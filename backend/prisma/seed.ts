declare const require: {
  (id: "bcryptjs"): typeof import("bcryptjs");
  (id: "dotenv"): typeof import("dotenv");
  (id: "../src/config/database"): typeof import("../src/config/database");
};
declare const process: {
  cwd: () => string;
  exit: (code?: number) => never;
};
declare const console: {
  error: (...data: unknown[]) => void;
  log: (...data: unknown[]) => void;
};

const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

dotenv.config({
  path: `${process.cwd()}/backend/.env`,
});

const { prisma } = require("../src/config/database") as {
  prisma: {
    user: {
      upsert: (args: {
        where: { username: string };
        update: {
          passwordHash: string;
          fullName: string;
          role: string;
          isActive: boolean;
        };
        create: {
          username: string;
          passwordHash: string;
          fullName: string;
          role: string;
          isActive: boolean;
        };
      }) => Promise<{
        id: string;
        username: string;
        role: string;
      }>;
    };
    $disconnect: () => Promise<void>;
  };
};

const seed = async (): Promise<void> => {
  const passwordHash = await bcrypt.hash("admin123", 10);

  const adminUser = await prisma.user.upsert({
    where: {
      username: "admin",
    },
    update: {
      passwordHash,
      fullName: "Administrator",
      role: "ADMIN",
      isActive: true,
    },
    create: {
      username: "admin",
      passwordHash,
      fullName: "Administrator",
      role: "ADMIN",
      isActive: true,
    },
  });

  console.log(`Seeded user: ${adminUser.username} (${adminUser.role})`);
};

void seed()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
