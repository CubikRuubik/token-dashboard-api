import { Inject, Injectable } from "@nestjs/common";
import { UserRepository } from "../contracts/user.repository";
import { User } from "../contracts/types";
import { ACTIVE_PRISMA, ActivePrisma } from "../clients/active-prisma";

/**
 * Single Prisma-based implementation of UserRepository — works for both engines,
 * because it talks to whichever client DatabaseModule bound to ACTIVE_PRISMA.
 */
@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(@Inject(ACTIVE_PRISMA) private readonly db: ActivePrisma) {}

  upsertByAddress(address: string): Promise<User> {
    const normalized = address.toLowerCase();
    return this.db.user.upsert({
      where: { address: normalized },
      update: {},
      create: { address: normalized },
    });
  }

  async listAddresses(): Promise<string[]> {
    const rows = await this.db.user.findMany({ select: { address: true } });
    return rows.map((r) => r.address);
  }
}
