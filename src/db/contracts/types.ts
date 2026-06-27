export interface User {
  id: string; // string → works for both Postgres + Mongo ObjectId (Phase 2)
  address: string;
  createdAt: Date;
}

export interface Token {
  id: string;
  address: string;
  name: string;
  symbol: string;
  decimals: number;
  chainId: number;
  userId: string; // owner — references User.id
}
export type NewToken = Omit<Token, "id">;

export interface Transfer {
  id: string;
  tokenAddress: string;
  from: string;
  to: string;
  amount: string;
  txHash: string;
  createdAt: Date;
}
export type NewTransfer = Omit<Transfer, "id" | "createdAt">;

export interface NonceRecord {
  address: string;
  nonce: string;
  expiresAt: Date;
}
