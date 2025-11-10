// lib/prisma.ts

// EN LUGAR DE IMPORTAR DIRECTAMENTE, importamos el "namespace" completo.
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  // Usamos Prisma.PrismaClient en lugar de solo PrismaClient
  prisma: PrismaClient | undefined;
};

// Y aquí también usamos Prisma.PrismaClient
export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}