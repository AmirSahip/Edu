import { seedDatabaseIfNeeded } from "@/lib/db/seed-prisma";

async function main() {
  const result = await seedDatabaseIfNeeded();
  console.log(result.seeded ? "Database seeded." : "Already seeded, skip.");
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
