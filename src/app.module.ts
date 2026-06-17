import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { TokensModule } from "./tokens/tokens.module";
import { TransfersModule } from "./transfers/transfers.module";
import { EthTransfersModule } from "./eth-transfers/eth-transfers.module";
import { IndexerModule } from "./indexer/indexer.module";
import { AuthModule } from "./auth/auth.module";

@Module({
  imports: [
    PrismaModule,
    TokensModule,
    TransfersModule,
    EthTransfersModule,
    IndexerModule,
    AuthModule,
  ],
})
export class AppModule {}
