import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { readFileSync } from "fs";

import { institutions } from "./seed-data/institutions.mjs";
import { campuses } from "./seed-data/campuses.mjs";
import { careers } from "./seed-data/careers.mjs";
import { onboardingSteps } from "./seed-data/onboarding-steps.mjs";
import { institutionalContent } from "./seed-data/institutional-content.mjs";
import { faqChatbot } from "./seed-data/faq-chatbot.mjs";
import { pointsOfInterest } from "./seed-data/points-of-interest.mjs";
import { getEvents } from "./seed-data/events.mjs";
import { getDemoUsers } from "./seed-data/demo-users.mjs";
import { buildDemoProgress } from "./seed-data/demo-progress.mjs";
import { getSupportRequests } from "./seed-data/support-requests.mjs";
import { getAuditLogs } from "./seed-data/audit-logs.mjs";

// ── Configuración ────────────────────────────────────────────────────────────

const DEMO_INSTITUTION_IDS = ["inst-demo-001", "inst-demo-002", "inst-demo-003"];

const SUBCOLLECTIONS = [
  "campuses",
  "careers",
  "onboardingSteps",
  "institutionalContent",
  "faqChatbot",
  "pointsOfInterest",
  "events",
  "users",
  "userProgress",
  "supportRequests",
  "auditLogs",
];

const args = process.argv.slice(2);
const doReset = args.includes("--reset");
const withDemoUsers = args.includes("--with-demo-users");

// ── Firebase Admin ────────────────────────────────────────────────────────────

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

const db = getFirestore();

// ── Helpers ───────────────────────────────────────────────────────────────────

async function batchWrite(writes) {
  const BATCH_SIZE = 400;
  for (let i = 0; i < writes.length; i += BATCH_SIZE) {
    const batch = db.batch();
    writes.slice(i, i + BATCH_SIZE).forEach(({ ref, data }) => batch.set(ref, data));
    await batch.commit();
  }
}

async function deleteCollection(colRef) {
  let remaining = true;
  while (remaining) {
    const snap = await colRef.limit(400).get();
    if (snap.empty) { remaining = false; break; }
    const batch = db.batch();
    snap.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
  }
}

function ts(date) {
  if (date instanceof Date) return date;
  return FieldValue.serverTimestamp();
}

function docData(obj, extra = {}) {
  const { id, ...rest } = obj;
  const now = new Date();
  return {
    ...rest,
    ...extra,
    createdAt: obj.createdAt ?? FieldValue.serverTimestamp(),
    updatedAt: obj.updatedAt ?? FieldValue.serverTimestamp(),
  };
}

// ── Reset ─────────────────────────────────────────────────────────────────────

async function resetDemoInstitutions() {
  console.log("🗑  Borrando instituciones demo...");
  for (const instId of DEMO_INSTITUTION_IDS) {
    const instRef = db.collection("institutions").doc(instId);
    const instSnap = await instRef.get();
    if (!instSnap.exists) continue;

    for (const sub of SUBCOLLECTIONS) {
      await deleteCollection(instRef.collection(sub));
    }
    await instRef.delete();
    console.log(`   ✓ Eliminada: ${instId}`);
  }
}

// ── Seed por institución ──────────────────────────────────────────────────────

async function seedInstitution(inst) {
  const instRef = db.collection("institutions").doc(inst.id);
  await instRef.set({
    institutionId: inst.id,
    name: inst.name,
    type: inst.type,
    status: inst.status,
    city: inst.city ?? null,
    region: inst.region ?? null,
    website: inst.website ?? null,
    supportEmail: inst.supportEmail ?? null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });
}

async function seedSubcollection(instId, collectionName, items) {
  if (!items.length) return;
  const instRef = db.collection("institutions").doc(instId);
  const writes = items.map((item) => {
    const { id, institutionId, ...rest } = item;
    return {
      ref: instRef.collection(collectionName).doc(id),
      data: {
        ...rest,
        institutionId: instId,
        createdAt: rest.createdAt ?? FieldValue.serverTimestamp(),
        updatedAt: rest.updatedAt ?? FieldValue.serverTimestamp(),
      },
    };
  });
  await batchWrite(writes);
}

// ── Demo users y progress ─────────────────────────────────────────────────────

async function seedDemoUsersAndProgress(now) {
  const users = getDemoUsers(now);
  const progress = buildDemoProgress(users, now);
  const requests = getSupportRequests(users.map((u) => u.uid), now);
  const logs = getAuditLogs(users.map((u) => u.uid), "admin-demo-001", now);

  const instRef = db.collection("institutions").doc("inst-demo-001");

  // Users
  const userWrites = users.map((u) => {
    const { uid, ...rest } = u;
    return {
      ref: instRef.collection("users").doc(uid),
      data: { userId: uid, ...rest },
    };
  });
  await batchWrite(userWrites);
  console.log(`   ✓ ${users.length} usuarios demo creados`);

  // Progress
  const progressWrites = progress.map((p) => {
    const { id, ...rest } = p;
    return {
      ref: instRef.collection("userProgress").doc(id),
      data: rest,
    };
  });
  await batchWrite(progressWrites);
  console.log(`   ✓ ${progress.length} registros de progreso creados`);

  // Support requests
  const supportWrites = requests.map((r) => {
    const { id, ...rest } = r;
    return {
      ref: instRef.collection("supportRequests").doc(id),
      data: rest,
    };
  });
  await batchWrite(supportWrites);
  console.log(`   ✓ ${requests.length} solicitudes de soporte creadas`);

  // Audit logs
  const logWrites = logs.map((l) => {
    const { id, ...rest } = l;
    return {
      ref: instRef.collection("auditLogs").doc(id),
      data: rest,
    };
  });
  await batchWrite(logWrites);
  console.log(`   ✓ ${logs.length} registros de auditoría creados`);
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function seed() {
  const now = Date.now();

  console.log("\n🌱 Neztep — Seed de Firestore");
  console.log(`   --reset: ${doReset}`);
  console.log(`   --with-demo-users: ${withDemoUsers}\n`);

  if (doReset) {
    await resetDemoInstitutions();
    console.log();
  }

  // 1. Instituciones
  console.log("📋 Creando instituciones...");
  for (const inst of institutions) {
    await seedInstitution(inst);
    console.log(`   ✓ ${inst.id}: ${inst.name}`);
  }

  // 2. Sedes
  console.log("\n🏢 Creando sedes (campuses)...");
  for (const instId of DEMO_INSTITUTION_IDS) {
    const items = campuses.filter((c) => c.institutionId === instId);
    await seedSubcollection(instId, "campuses", items);
  }
  console.log(`   ✓ ${campuses.length} sedes totales`);

  // 3. Carreras
  console.log("\n🎓 Creando carreras...");
  for (const instId of DEMO_INSTITUTION_IDS) {
    const items = careers.filter((c) => c.institutionId === instId);
    await seedSubcollection(instId, "careers", items);
  }
  console.log(`   ✓ ${careers.length} carreras totales`);

  // 4. Onboarding steps
  console.log("\n📝 Creando pasos de onboarding...");
  for (const instId of DEMO_INSTITUTION_IDS) {
    const items = onboardingSteps.filter((s) => s.institutionId === instId);
    await seedSubcollection(instId, "onboardingSteps", items);
  }
  console.log(`   ✓ ${onboardingSteps.length} pasos totales`);

  // 5. Contenido institucional
  console.log("\n📚 Creando contenido institucional...");
  for (const instId of DEMO_INSTITUTION_IDS) {
    const items = institutionalContent.filter((c) => c.institutionId === instId);
    await seedSubcollection(instId, "institutionalContent", items);
  }
  console.log(`   ✓ ${institutionalContent.length} recursos totales`);

  // 6. FAQ Chatbot
  console.log("\n💬 Creando FAQs del chatbot...");
  await seedSubcollection("inst-demo-001", "faqChatbot", faqChatbot);
  console.log(`   ✓ ${faqChatbot.length} FAQs`);

  // 7. Puntos de interés
  console.log("\n📍 Creando puntos de interés...");
  await seedSubcollection("inst-demo-001", "pointsOfInterest", pointsOfInterest);
  console.log(`   ✓ ${pointsOfInterest.length} puntos de interés`);

  // 8. Eventos
  console.log("\n📅 Creando eventos...");
  const events = getEvents(now);
  await seedSubcollection("inst-demo-001", "events", events);
  console.log(`   ✓ ${events.length} eventos`);

  // 9. Demo users (opcional)
  if (withDemoUsers) {
    console.log("\n👥 Creando usuarios demo y progreso...");
    await seedDemoUsersAndProgress(now);
  }

  console.log("\n🎉 Seed completado exitosamente.\n");
  console.log("📌 Instituciones creadas:");
  institutions.forEach((i) => console.log(`   • ${i.id}: ${i.name} (${i.type})`));
  console.log("\n📌 Para usar en registro: inst-demo-001 / inst-demo-002 / inst-demo-003");
  if (withDemoUsers) {
    console.log("📌 Distribución de progreso:");
    console.log("   • 72 usuarios — onboarding completo (100%)");
    console.log("   • 30 usuarios — onboarding parcial (1–5 pasos)");
    console.log("   • 18 usuarios — sin iniciar");
  }
  console.log();
  process.exit(0);
}

seed().catch((err) => {
  console.error("\n❌ Error en seed:", err);
  process.exit(1);
});
