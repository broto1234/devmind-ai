
import "dotenv/config";
import { prisma } from "../app/lib/prisma";
import { hashPassword } from "../app/lib/auth/password";

async function main() {
  const email = "demo@devmind.ai";
  const password = process.env.DEMO_USER_PASSWORD;

  if (!password) {
    throw new Error("DEMO_USER_PASSWORD is missing from .env");
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash },
    create: {
      email,
      passwordHash,
    },
  });

  console.log(`Demo account ready: ${user.email}`);
}

main()
  .catch((error) => {
    console.error("Failed to create demo account:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });