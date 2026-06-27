import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { readFileSync } from "fs";

const DEMO_USER = {
  email: "sofia@umv.cl",
  password: "Demo2026.",
  fullName: "Sofia Ramirez Gonzalez",
  career: "Ingenieria en Informatica",
  campus: "Sede Central",
  institutionId: "inst-demo-001",
  role: "student",
  status: "active",
};

const env = readFileSync(".env.local", "utf-8")
  .split("\n")
  .reduce((acc, line) => {
    const [key, ...val] = line.split("=");
    if (key && val.length) acc[key.trim()] = val.join("=").trim().replace(/^"|"$/g, "");
    return acc;
  }, {});

initializeApp({
  credential: cert({
    projectId: env.FIREBASE_PROJECT_ID,
    clientEmail: env.FIREBASE_CLIENT_EMAIL,
    privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
});

const auth = getAuth();
const db = getFirestore();

async function getOrCreateUser() {
  try {
    const existing = await auth.getUserByEmail(DEMO_USER.email);
    await auth.updateUser(existing.uid, {
      displayName: DEMO_USER.fullName,
      password: DEMO_USER.password,
    });
    return existing.uid;
  } catch (error) {
    if (error?.code !== "auth/user-not-found") {
      throw error;
    }

    const created = await auth.createUser({
      email: DEMO_USER.email,
      password: DEMO_USER.password,
      displayName: DEMO_USER.fullName,
    });

    return created.uid;
  }
}

async function replaceUserProgress(uid) {
  const institutionRef = db.collection("institutions").doc(DEMO_USER.institutionId);
  const stepsSnap = await institutionRef
    .collection("onboardingSteps")
    .where("status", "==", "active")
    .orderBy("order", "asc")
    .get();

  const completedSteps = stepsSnap.docs.slice(0, 2);
  const existingProgress = await institutionRef
    .collection("userProgress")
    .where("userId", "==", uid)
    .get();

  const batch = db.batch();
  existingProgress.docs.forEach((doc) => batch.delete(doc.ref));

  const now = new Date();
  completedSteps.forEach((stepDoc, index) => {
    const completedAt = new Date(now.getTime() - (completedSteps.length - index) * 24 * 60 * 60 * 1000);
    const ref = institutionRef.collection("userProgress").doc(`progress-${uid}-${stepDoc.id}`);
    batch.set(ref, {
      userId: uid,
      institutionId: DEMO_USER.institutionId,
      stepId: stepDoc.id,
      status: "completed",
      completedAt,
      createdAt: completedAt,
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  await batch.commit();

  return completedSteps.length;
}

async function provision() {
  const institutionRef = db.collection("institutions").doc(DEMO_USER.institutionId);
  const institutionSnap = await institutionRef.get();

  if (!institutionSnap.exists) {
    throw new Error(
      `La institucion ${DEMO_USER.institutionId} no existe. Ejecuta primero: node scripts/seed.mjs --reset --with-demo-users`
    );
  }

  const uid = await getOrCreateUser();

  await auth.setCustomUserClaims(uid, {
    institutionId: DEMO_USER.institutionId,
    role: DEMO_USER.role,
  });

  await institutionRef.collection("users").doc(uid).set(
    {
      userId: uid,
      institutionId: DEMO_USER.institutionId,
      email: DEMO_USER.email,
      fullName: DEMO_USER.fullName,
      role: DEMO_USER.role,
      career: DEMO_USER.career,
      campus: DEMO_USER.campus,
      firstLogin: false,
      status: DEMO_USER.status,
      updatedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  const completedSteps = await replaceUserProgress(uid);

  console.log("\n[ok] Sofia demo provisionada");
  console.log(`   uid: ${uid}`);
  console.log(`   institutionId: ${DEMO_USER.institutionId}`);
  console.log(`   email: ${DEMO_USER.email}`);
  console.log(`   password: ${DEMO_USER.password}`);
  console.log(`   progress seeded: ${completedSteps} pasos completados`);
  console.log("   Si el usuario ya tenia sesion, debe cerrar sesion y volver a iniciar para refrescar claims.\n");
}

provision().catch((error) => {
  console.error("\n[error] Error provisionando a Sofia:", error.message ?? error);
  process.exit(1);
});
