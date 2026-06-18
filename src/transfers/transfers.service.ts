import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class TransfersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByAddress(address: string) {
    const normalized = address.toLowerCase();
    const transfers = await this.prisma.transfer.findMany({
      where: { OR: [{ from: normalized }, { to: normalized }] },
      orderBy: { createdAt: "desc" },
    });

    const addresses = [...new Set(transfers.map((t) => t.tokenAddress))];
    const tokens = await this.prisma.token.findMany({
      where: { address: { in: addresses } },
      select: { address: true, symbol: true },
    });
    const symbolMap = Object.fromEntries(
      tokens.map((t) => [t.address.toLowerCase(), t.symbol]),
    );

    return transfers.map((t) => ({
      ...t,
      symbol: symbolMap[t.tokenAddress.toLowerCase()] ?? null,
    }));
  }
}
