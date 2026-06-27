import { Token, NewToken } from "./types";

export interface TokenRepository {
  listByOwner(userId: string, chainId: number): Promise<Token[]>;
  deleteOwned(id: string, userId: string): Promise<boolean>;
  upsert(input: NewToken): Promise<Token>;

  distinctAddresses(): Promise<string[]>;
  listByAddresses(
    addresses: string[],
  ): Promise<Pick<Token, "address" | "symbol">[]>;
}

export const TOKEN_REPO = Symbol("TokenRepository");
