import { prisma } from "../src/lib/prisma";
import { seedDatabase } from "../src/lib/seed-data";

async function main() {
  console.log("Seeding Buildemics Student Directory database...");
  await seedDatabase();
  const count = await prisma.studentProfile.count();
  console.log(`Seed complete. Total student profiles in database: ${count}`);
}

main()
  .catch((err) => {
    console.error("Error seeding database:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
