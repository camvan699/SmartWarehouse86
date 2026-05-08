import type { PrismaClient as PrismaClientType } from "@prisma/client";

declare const require: (id: "@prisma/client") => typeof import("@prisma/client");
declare const exports: {
  prisma?: InstanceType<typeof PrismaClient>;
};

declare const process: {
  env: {
    NODE_ENV?: string;
  };
};

const { PrismaClient } = require("@prisma/client");

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClientType;
};

// Dùng singleton để toàn bộ backend chỉ dùng một kết nối PrismaClient.
const prisma = globalForPrisma.prisma ?? new PrismaClient();

// Khi dev có hot-reload, lưu PrismaClient vào global để tránh tạo nhiều kết nối.
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

exports.prisma = prisma;
