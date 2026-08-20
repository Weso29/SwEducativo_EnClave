import { PrismaClient } from "@prisma/client";

/**
 * Prisma se instancia una sola vez por proceso. En desarrollo Next recarga los
 * modulos en caliente, asi que el cliente se cachea en globalThis para no
 * agotar el pool de conexiones.
 */
const globalParaPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalParaPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalParaPrisma.prisma = db;
}
