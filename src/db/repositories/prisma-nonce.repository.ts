import { Inject, Injectable } from "@nestjs/common";
import { NonceRepository } from "../contracts/nonce.repository";
import { NonceRecord } from "../contracts/types";
import { ACTIVE_PRISMA, ActivePrisma } from "../clients/active-prisma";

@Injectable()
export class PrismaNonceRepository implements NonceRepository {
  constructor(@Inject(ACTIVE_PRISMA) private readonly db: ActivePrisma) {}

  async set(address: string, nonce: string, expiresAt: Date): Promise<void> {
    await this.db.authNonce.upsert({
      where: { address },
      update: { nonce, expiresAt },
      create: { address, nonce, expiresAt },
    });
  }

  get(address: string): Promise<NonceRecord | null> {
    return this.db.authNonce.findUnique({ where: { address } });
  }

  async delete(address: string): Promise<void> {
    await this.db.authNonce.deleteMany({ where: { address } });
  }
}
