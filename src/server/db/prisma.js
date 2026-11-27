import { PrismaClient } from "@prisma/client";

// Pola koneksi database sederhana di JavaScript
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
