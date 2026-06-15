import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync } from "fs";

const DEFAULT_INSTITUTION_ID = "inst-demo-001";

function parseEnvFile() {
  return readFileSync(".env.local", "utf-8")
    .split("\n")
    .reduce((acc, line) => {
      const [key, ...value] = line.split("=");
      if (!key || value.length === 0) return acc;

      acc[key.trim()] = value.join("=").trim().replace(/^"|"$/g, "");
      return acc;
    }, {});
}

function initDb() {
  const env = parseEnvFile();

  if (!getApps().length) {
    initializeApp({
      credential: cert({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      }),
    });
  }

  return getFirestore();
}

function printUsage() {
  console.log("Uso:");
  console.log("  node scripts/cleanup-user-progress.mjs --userId=<uid> [--keep=oldest|newest] [--apply]");
  console.log("  node scripts/cleanup-user-progress.mjs --all-users --confirm-all-users [--keep=oldest|newest] [--apply]");
  console.log("");
  console.log("Detalles:");
  console.log(`  - institutionId fijo por defecto: ${DEFAULT_INSTITUTION_ID}`);
  console.log("  - dry-run por defecto; agrega --apply para borrar duplicados");
  console.log("  - sin --confirm-all-users no se procesan otros usuarios en bloque");
}

function parseArgs(argv) {
  const options = {
    institutionId: DEFAULT_INSTITUTION_ID,
    userId: null,
    keep: "newest",
    apply: false,
    allUsers: false,
    confirmAllUsers: false,
  };

  for (const arg of argv) {
    if (arg.startsWith("--userId=")) {
      options.userId = arg.slice("--userId=".length);
      continue;
    }

    if (arg.startsWith("--keep=")) {
      options.keep = arg.slice("--keep=".length) === "oldest" ? "oldest" : "newest";
      continue;
    }

    if (arg === "--apply") {
      options.apply = true;
      continue;
    }

    if (arg === "--all-users") {
      options.allUsers = true;
      continue;
    }

    if (arg === "--confirm-all-users") {
      options.confirmAllUsers = true;
    }
  }

  return options;
}

function toMillis(value) {
  if (!value) return 0;
  if (typeof value.toDate === "function") {
    return value.toDate().getTime();
  }

  return 0;
}

function sortDocs(docs, keep) {
  return [...docs].sort((a, b) => {
    const aTime = Math.max(toMillis(a.data().createdAt), toMillis(a.data().completedAt));
    const bTime = Math.max(toMillis(b.data().createdAt), toMillis(b.data().completedAt));
    return keep === "oldest" ? aTime - bTime : bTime - aTime;
  });
}

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (!options.userId && !(options.allUsers && options.confirmAllUsers)) {
    printUsage();
    process.exit(1);
  }

  const db = initDb();
  const progressRef = db
    .collection("institutions")
    .doc(options.institutionId)
    .collection("userProgress");

  const snapshot = options.userId
    ? await progressRef.where("userId", "==", options.userId).get()
    : await progressRef.get();

  const groups = new Map();

  for (const doc of snapshot.docs) {
    const data = doc.data();
    const userId = data.userId;
    const stepId = data.stepId;

    if (!userId || !stepId) continue;

    const key = `${userId}::${stepId}`;
    const existing = groups.get(key) ?? [];
    existing.push(doc);
    groups.set(key, existing);
  }

  const duplicateGroups = Array.from(groups.entries()).filter(([, docs]) => docs.length > 1);

  if (duplicateGroups.length === 0) {
    console.log("No se encontraron duplicados para los filtros indicados.");
    return;
  }

  console.log(`Se encontraron ${duplicateGroups.length} grupos duplicados.`);

  let deletedDocs = 0;
  const batch = db.batch();

  for (const [key, docs] of duplicateGroups) {
    const orderedDocs = sortDocs(docs, options.keep);
    const [keptDoc, ...docsToDelete] = orderedDocs;

    console.log(`\n${key}`);
    console.log(`  conservar: ${keptDoc.id}`);
    for (const duplicateDoc of docsToDelete) {
      console.log(`  eliminar: ${duplicateDoc.id}`);
      if (options.apply) {
        batch.delete(duplicateDoc.ref);
      }
      deletedDocs += 1;
    }
  }

  if (!options.apply) {
    console.log("\nDry-run finalizado. Agrega --apply para ejecutar los borrados.");
    return;
  }

  await batch.commit();
  console.log(`\nLimpieza aplicada. Documentos eliminados: ${deletedDocs}`);
}

main().catch((error) => {
  console.error("Error limpiando userProgress:", error);
  process.exit(1);
});
