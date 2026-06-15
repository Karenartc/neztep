import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { readFileSync } from "fs";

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

const adminAuth = getAuth();

const uid = process.argv[2] ?? process.env.ADMIN_UID;
const institutionId = process.argv[3] ?? process.env.ADMIN_INSTITUTION_ID ?? "inst-demo-001";

if (!uid) {
  console.error("❌ Proporciona el UID del usuario como argumento:");
  console.error("   node scripts/set-admin.mjs <UID> [institutionId]");
  console.error("   o define ADMIN_UID en el entorno.");
  process.exit(1);
}

async function setAdminClaims() {
  console.log(`🔐 Asignando claims de administrador...`);
  console.log(`   uid:           ${uid}`);
  console.log(`   institutionId: ${institutionId}`);

  await adminAuth.setCustomUserClaims(uid, { role: "admin", institutionId });

  const user = await adminAuth.getUser(uid);
  console.log(`✅ Claims asignados a: ${user.email ?? uid}`);
  console.log("   El usuario debe cerrar sesión y volver a iniciar para activar los nuevos claims.");

  process.exit(0);
}

setAdminClaims().catch((err) => {
  console.error("❌ Error:", err.message);
  process.exit(1);
});
