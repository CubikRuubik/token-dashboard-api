import { PrismaPostgresService } from "./prisma-postgres.service";

export const ACTIVE_PRISMA = Symbol("ACTIVE_PRISMA");

export type ActivePrisma = PrismaPostgresService;
