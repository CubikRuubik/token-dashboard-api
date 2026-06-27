import { Injectable } from "@nestjs/common";
import { TransferRepository } from "../contracts/transfer.repository";
import { Transfer, NewTransfer } from "../contracts/types";
import { MongoService } from "../clients/mongo.service";

function toTransfer(doc: any): Transfer {
  return {
    id: doc._id.toString(),
    tokenAddress: doc.tokenAddress,
    from: doc.from,
    to: doc.to,
    amount: doc.amount,
    txHash: doc.txHash,
    createdAt: doc.createdAt,
  };
}

@Injectable()
export class MongoTransferRepository implements TransferRepository {
  constructor(private readonly mongo: MongoService) {}

  private get col() {
    return this.mongo.db.collection("Transfer");
  }

  async findByParticipant(address: string): Promise<Transfer[]> {
    const a = address.toLowerCase();
    const docs = await this.col
      .find({ $or: [{ from: a }, { to: a }] })
      .sort({ createdAt: -1 })
      .toArray();
    return docs.map(toTransfer);
  }

  async existsByTxHash(txHash: string): Promise<boolean> {
    const doc = await this.col.findOne({ txHash }, { projection: { _id: 1 } });
    return doc !== null;
  }

  async saveIfNew(input: NewTransfer): Promise<void> {
    await this.col.updateOne(
      { txHash: input.txHash },
      {
        $setOnInsert: {
          tokenAddress: input.tokenAddress.toLowerCase(),
          from: input.from.toLowerCase(),
          to: input.to.toLowerCase(),
          amount: input.amount,
          txHash: input.txHash,
          createdAt: new Date(),
        },
      },
      { upsert: true },
    );
  }
}
