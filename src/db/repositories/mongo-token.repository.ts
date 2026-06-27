import { Injectable } from "@nestjs/common";
import { ObjectId } from "mongodb";
import { TokenRepository } from "../contracts/token.repository";
import { Token, NewToken } from "../contracts/types";
import { MongoService } from "../clients/mongo.service";

function toToken(doc: any): Token {
  return {
    id: doc._id.toString(),
    address: doc.address,
    name: doc.name,
    symbol: doc.symbol,
    decimals: doc.decimals,
    chainId: doc.chainId,
    userId: doc.userId,
  };
}

@Injectable()
export class MongoTokenRepository implements TokenRepository {
  constructor(private readonly mongo: MongoService) {}

  private get col() {
    return this.mongo.db.collection("Token");
  }

  async listByOwner(userId: string, chainId: number): Promise<Token[]> {
    const docs = await this.col
      .find({ userId, chainId })
      .sort({ createdAt: 1 })
      .toArray();
    return docs.map(toToken);
  }

  async deleteOwned(id: string, userId: string): Promise<boolean> {
    if (!ObjectId.isValid(id)) return false;
    const res = await this.col.deleteOne({ _id: new ObjectId(id), userId });
    return res.deletedCount > 0;
  }

  async upsert(input: NewToken): Promise<Token> {
    const address = input.address.toLowerCase();
    const key = { address, chainId: input.chainId, userId: input.userId };
    await this.col.updateOne(
      key,
      {
        $setOnInsert: {
          ...key,
          name: input.name,
          symbol: input.symbol,
          decimals: input.decimals,
          createdAt: new Date(),
        },
      },
      { upsert: true },
    );
    const doc = await this.col.findOne(key);
    return toToken(doc);
  }

  async distinctAddresses(): Promise<string[]> {
    return (await this.col.distinct("address")) as string[];
  }

  async listByAddresses(
    addresses: string[],
  ): Promise<Pick<Token, "address" | "symbol">[]> {
    const docs = await this.col
      .find({ address: { $in: addresses } }, { projection: { address: 1, symbol: 1 } })
      .toArray();
    return docs.map((d) => ({ address: d.address, symbol: d.symbol }));
  }
}
