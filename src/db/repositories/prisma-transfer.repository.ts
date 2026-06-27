import { Inject, Injectable } from "@nestjs/common";
import { TransferRepository } from "../contracts/transfer.repository";
import { Transfer, NewTransfer } from "../contracts/types";
import { ACTIVE_PRISMA, ActivePrisma } from "../clients/active-prisma";

@Injectable()
export class PrismaTransferRepository implements TransferRepository {
  constructor(@Inject(ACTIVE_PRISMA) private readonly db: ActivePrisma) {}

  findByParticipant(address: string): Promise<Transfer[]> {
    const normalized = address.toLowerCase();
    return this.db.transfer.findMany({
      where: { OR: [{ from: normalized }, { to: normalized }] },
      orderBy: { createdAt: "desc" },
    });
  }

  async existsByTxHash(txHash: string): Promise<boolean> {
    const row = await this.db.transfer.findUnique({
      where: { txHash },
      select: { id: true },
    });
    return row !== null;
  }

  async saveIfNew(input: NewTransfer): Promise<void> {
    // Idempotent insert keyed by txHash; addresses normalized to lowercase.
    await this.db.transfer.upsert({
      where: { txHash: input.txHash },
      update: {},
      create: {
        tokenAddress: input.tokenAddress.toLowerCase(),
        from: input.from.toLowerCase(),
        to: input.to.toLowerCase(),
        amount: input.amount,
        txHash: input.txHash,
      },
    });
  }
}
