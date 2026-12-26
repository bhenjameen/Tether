const { execSync } = require("child_process");

const dbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  process.env.PRISMA_DATABASE_URL ||
  process.env.POSTGRES_URL_NON_POOLING;

if (!dbUrl) {
  console.log("[db-push] No database URL found in environment; skipping prisma db push.");
  process.exit(0);
}

const env = { ...process.env, DATABASE_URL: dbUrl };
const maxAttempts = 3;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function run() {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(`[db-push] Running prisma db push (attempt ${attempt}/${maxAttempts})...`);
      execSync("node ./node_modules/prisma/build/index.js db push --skip-generate", { stdio: "inherit", env });
      console.log("[db-push] Database schema synced successfully.");
      process.exit(0);
    } catch (error) {
      if (attempt < maxAttempts) {
        console.warn(`[db-push] Attempt ${attempt} failed (database may be waking up). Retrying in 4s...`);
        await sleep(4000);
      } else {
        console.warn("[db-push] Could not push schema during build; continuing build so deployment is not blocked.");
        process.exit(0);
      }
    }
  }
}

run();
