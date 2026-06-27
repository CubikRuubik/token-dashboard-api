import { User } from "./types";

export interface UserRepository {
  upsertByAddress(address: string): Promise<User>;

  listAddresses(): Promise<string[]>;
}

export const USER_REPO = Symbol("UserRepository");
