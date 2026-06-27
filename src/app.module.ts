import { Module } from "@nestjs/common";
import { DatabaseModule } from "./db/database.module";
import { TokensModule } from "./tokens/tokens.module";
import { TransfersModule } from "./transfers/transfers.module";
import { EthTransfersModule } from "./eth-transfers/eth-transfers.module";
import { IndexerModule } from "./indexer/indexer.module";
import { AuthModule } from "./auth/auth.module";

@Module({
  imports: [
    DatabaseModule,
    TokensModule,
    TransfersModule,
    EthTransfersModule,
    IndexerModule,
    AuthModule,
  ],
})
export class AppModule {}
