import { Injectable } from "@nestjs/common";
import { UserRepository } from "../contracts/user.repository";
import { User } from "../contracts/types";
import { MongoService } from "../clients/mongo.service";

@Injectable()
export class MongoUserRepository implements UserRepository {
  constructor(private readonly mongo: MongoService) {}

  private get col() {
    return this.mongo.db.collection("User");
  }

  async upsertByAddress(address: string): Promise<User> {
    const normalized = address.toLowerCase();
    await this.col.updateOne(
      { address: normalized },
      { $setOnInsert: { address: normalized, createdAt: new Date() } },
      { upsert: true },
    );
    const doc = await this.col.findOne({ address: normalized });
    return { id: doc!._id.toString(), address: doc!.address, createdAt: doc!.createdAt };
  }

  async listAddresses(): Promise<string[]> {
    const docs = await this.col.find({}, { projection: { address: 1 } }).toArray();
    return docs.map((d) => d.address);
  }
}
