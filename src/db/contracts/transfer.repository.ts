import { Transfer, NewTransfer } from "./types";

export interface TransferRepository {
  findByParticipant(address: string): Promise<Transfer[]>;

  existsByTxHash(txHash: string): Promise<boolean>;

  saveIfNew(input: NewTransfer): Promise<void>;
}

export const TRANSFER_REPO = Symbol("TransferRepository");
