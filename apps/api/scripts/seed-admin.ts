import { hash } from "@node-rs/argon2";
import { PrismaClient } from "@prisma/client";
import "dotenv/config";

const prisma = new PrismaClient();

const ARGON2_OPTS = {
  memoryCost: 65_536,
  timeCost: 3,
  parallelism: 1,
};

const USERNAME = "garpit";
const EMAIL = "garpit@skuycv.id";
const NAME = "Garpit Admin";
const PASSWORD = "garpit69_";

async function main() {
  const pepper = process.env.AUTH_PEPPER;
  if (!pepper) {
    throw new Error("AUTH_PEPPER not set in .env");
  }
  console.log("Using AUTH_PEPPER:", pepper.slice(0, 8) + "...");

  // peppered = password + pepper (string concat, same as crypto.ts)
  const pepperedPassword = PASSWORD + pepper;
  const passwordHash = await hash(pepperedPassword, ARGON2_OPTS);

  console.log("Generated hash:", passwordHash.slice(0, 30) + "...");

  // Check if admin already exists
  const existing = await prisma.user.findFirst({
    where: { username: USERNAME },
  });

  if (existing) {
    // Update password hash
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        passwordHash,
        role: "ADMIN",
        status: "ACTIVE",
        failedLogins: 0,
        lockedUntil: null,
        emailVerifiedAt: new Date(),
      },
    });
    console.log("Admin user UPDATED:", USERNAME, "Role: ADMIN");
  } else {
    // Create new admin
    await prisma.user.create({
      data: {
        username: USERNAME,
        email: EMAIL,
        name: NAME,
        passwordHash,
        role: "ADMIN",
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
      },
    });
    console.log("Admin user CREATED:", USERNAME, "Role: ADMIN");
  }

  // Verify password works
  const { verify } = await import("@node-rs/argon2");
  const isValid = await verify(passwordHash, pepperedPassword);
  console.log("Password verification test:", isValid ? "PASSED ✓" : "FAILED ✗");

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("Error:", e);
  process.exit(1);
});
