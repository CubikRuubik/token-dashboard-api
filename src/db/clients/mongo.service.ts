import { Injectable, OnModuleInit, OnModuleDestroy } from "@nestjs/common";
import { MongoClient, Db } from "mongodb";

/**
 * MongoDB connection via the native driver (Prisma 7 doesn't support Mongo yet).
 * The driver connects lazily on first operation, so `db` is usable immediately;
 * onModuleInit just ensures the unique indexes exist.
 */
@Injectable()
export class MongoService implements OnModuleInit, OnModuleDestroy {
  private readonly client: MongoClient;
  readonly db: Db;

  constructor() {
    this.client = new MongoClient(process.env.DATABASE_URL!);
    this.db = this.client.db(); // database name comes from the connection string
  }

  async onModuleInit() {
    await this.ensureIndexes();
  }

  async onModuleDestroy() {
    await this.client.close();
  }

  private async ensureIndexes() {
    const specs: { coll: string; keys: Record<string, 1> }[] = [
      { coll: "User", keys: { address: 1 } },
      { coll: "Token", keys: { address: 1, chainId: 1, userId: 1 } },
      { coll: "Transfer", keys: { txHash: 1 } },
      { coll: "AuthNonce", keys: { address: 1 } },
    ];
    for (const { coll, keys } of specs) {
      try {
        await this.db.collection(coll).createIndex(keys, { unique: true });
      } catch (err: any) {
        // An equivalent unique index may already exist under a different name
        // (e.g. one created by an earlier `prisma db push`). Uniqueness is still
        // enforced, so ignore the name/options conflict; rethrow anything else.
        if (err?.code !== 85 && err?.code !== 86) throw err;
      }
    }
  }
}
