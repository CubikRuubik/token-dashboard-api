import { Module } from '@nestjs/common'
import { AuthModule } from '../auth/auth.module'
import { EthTransfersController } from './eth-transfers.controller'
import { EthTransfersService } from './eth-transfers.service'

@Module({
  imports: [AuthModule],
  controllers: [EthTransfersController],
  providers: [EthTransfersService],
})
export class EthTransfersModule {}
