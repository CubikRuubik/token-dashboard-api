import { NonceRecord } from "./types";

export interface NonceRepository {
  set(address: string, nonce: string, expiresAt: Date): Promise<void>;

  get(address: string): Promise<NonceRecord | null>;

  delete(address: string): Promise<void>;
}

export const NONCE_REPO = Symbol("NonceRepository");
