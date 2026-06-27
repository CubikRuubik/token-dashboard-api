import { Inject, Injectable } from "@nestjs/common";
import { TRANSFER_REPO, TransferRepository } from "../db/contracts/transfer.repository";
import { TOKEN_REPO, TokenRepository } from "../db/contracts/token.repository";

@Injectable()
export class TransfersService {
  constructor(
    @Inject(TRANSFER_REPO) private readonly transfers: TransferRepository,
    @Inject(TOKEN_REPO) private readonly tokens: TokenRepository,
  ) {}

  async findByAddress(address: string) {
    const transfers = await this.transfers.findByParticipant(address);

    const addresses = [...new Set(transfers.map((t) => t.tokenAddress))];
    const tokenSymbols = await this.tokens.listByAddresses(addresses);
    const symbolMap = Object.fromEntries(
      tokenSymbols.map((t) => [t.address.toLowerCase(), t.symbol]),
    );

    return transfers.map((t) => ({
      ...t,
      symbol: symbolMap[t.tokenAddress.toLowerCase()] ?? null,
    }));
  }
}
