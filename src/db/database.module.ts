import { Global, Module } from "@nestjs/common";
import { PrismaPostgresService } from "./clients/prisma-postgres.service";
import { MongoService } from "./clients/mongo.service";
import { ACTIVE_PRISMA } from "./clients/active-prisma";
import { USER_REPO } from "./contracts/user.repository";
import { TOKEN_REPO } from "./contracts/token.repository";
import { TRANSFER_REPO } from "./contracts/transfer.repository";
import { NONCE_REPO } from "./contracts/nonce.repository";
import { PrismaUserRepository } from "./repositories/prisma-user.repository";
import { PrismaTokenRepository } from "./repositories/prisma-token.repository";
import { PrismaTransferRepository } from "./repositories/prisma-transfer.repository";
import { PrismaNonceRepository } from "./repositories/prisma-nonce.repository";
import { MongoUserRepository } from "./repositories/mongo-user.repository";
import { MongoTokenRepository } from "./repositories/mongo-token.repository";
import { MongoTransferRepository } from "./repositories/mongo-transfer.repository";
import { MongoNonceRepository } from "./repositories/mongo-nonce.repository";

// Read at DI-resolution time (after env is loaded), never at module-import time.
const isMongo = () => (process.env.DB_DRIVER ?? "postgres") === "mongo";

@Global()
@Module({
  providers: [
    {
      // The active connection: native Mongo driver OR Prisma (Postgres).
      // Only the selected one is instantiated. ACTIVE_PRISMA = "active connection".
      provide: ACTIVE_PRISMA,
      useFactory: () => (isMongo() ? new MongoService() : new PrismaPostgresService()),
    },
    {
      provide: USER_REPO,
      useFactory: (conn) =>
        isMongo() ? new MongoUserRepository(conn) : new PrismaUserRepository(conn),
      inject: [ACTIVE_PRISMA],
    },
    {
      provide: TOKEN_REPO,
      useFactory: (conn) =>
        isMongo() ? new MongoTokenRepository(conn) : new PrismaTokenRepository(conn),
      inject: [ACTIVE_PRISMA],
    },
    {
      provide: TRANSFER_REPO,
      useFactory: (conn) =>
        isMongo()
          ? new MongoTransferRepository(conn)
          : new PrismaTransferRepository(conn),
      inject: [ACTIVE_PRISMA],
    },
    {
      provide: NONCE_REPO,
      useFactory: (conn) =>
        isMongo() ? new MongoNonceRepository(conn) : new PrismaNonceRepository(conn),
      inject: [ACTIVE_PRISMA],
    },
  ],
  exports: [USER_REPO, TOKEN_REPO, TRANSFER_REPO, NONCE_REPO],
})
export class DatabaseModule {}
