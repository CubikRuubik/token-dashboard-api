import { Inject, Injectable } from "@nestjs/common";
import { TokenRepository } from "../contracts/token.repository";
import { Token, NewToken } from "../contracts/types";
import { ACTIVE_PRISMA, ActivePrisma } from "../clients/active-prisma";

@Injectable()
export class PrismaTokenRepository implements TokenRepository {
  constructor(@Inject(ACTIVE_PRISMA) private readonly db: ActivePrisma) {}

  listByOwner(userId: string, chainId: number): Promise<Token[]> {
    return this.db.token.findMany({
      where: { userId, chainId },
      orderBy: { createdAt: "asc" },
    });
  }

  async deleteOwned(id: string, userId: string): Promise<boolean> {
    // deleteMany scopes to the owner and never throws when nothing matches.
    const { count } = await this.db.token.deleteMany({ where: { id, userId } });
    return count > 0;
  }

  upsert(input: NewToken): Promise<Token> {
    const address = input.address.toLowerCase();
    return this.db.token.upsert({
      where: {
        address_chainId_userId: {
          address,
          chainId: input.chainId,
          userId: input.userId,
        },
      },
      update: {},
      create: { ...input, address },
    });
  }

  async distinctAddresses(): Promise<string[]> {
    const rows = await this.db.token.findMany({ select: { address: true } });
    return [...new Set(rows.map((r) => r.address))];
  }

  listByAddresses(
    addresses: string[],
  ): Promise<Pick<Token, "address" | "symbol">[]> {
    return this.db.token.findMany({
      where: { address: { in: addresses } },
      select: { address: true, symbol: true },
    });
  }
}
