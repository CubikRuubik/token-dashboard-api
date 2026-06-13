import { Module } from '@nestjs/common'
import { EthTransfersController } from './eth-transfers.controller'
import { EthTransfersService } from './eth-transfers.service'

@Module({
  controllers: [EthTransfersController],
  providers: [EthTransfersService],
})
export class EthTransfersModule {}
