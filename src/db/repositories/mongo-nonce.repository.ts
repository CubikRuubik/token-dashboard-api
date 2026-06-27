import { Injectable } from "@nestjs/common";
import { NonceRepository } from "../contracts/nonce.repository";
import { NonceRecord } from "../contracts/types";
import { MongoService } from "../clients/mongo.service";

@Injectable()
export class MongoNonceRepository implements NonceRepository {
  constructor(private readonly mongo: MongoService) {}

  private get col() {
    return this.mongo.db.collection("AuthNonce");
  }

  async set(address: string, nonce: string, expiresAt: Date): Promise<void> {
    await this.col.updateOne(
      { address },
      { $set: { nonce, expiresAt }, $setOnInsert: { address, createdAt: new Date() } },
      { upsert: true },
    );
  }

  async get(address: string): Promise<NonceRecord | null> {
    const doc = await this.col.findOne({ address });
    return doc ? { address: doc.address, nonce: doc.nonce, expiresAt: doc.expiresAt } : null;
  }

  async delete(address: string): Promise<void> {
    await this.col.deleteOne({ address });
  }
}
