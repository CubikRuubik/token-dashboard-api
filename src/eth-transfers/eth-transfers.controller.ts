import { Controller, Get, Query, BadRequestException } from '@nestjs/common'
import { EthTransfersService } from './eth-transfers.service'

@Controller('eth-transfers')
export class EthTransfersController {
  constructor(private readonly ethTransfers: EthTransfersService) {}

  @Get()
  getTransfers(@Query('address') address: string) {
    if (!address) throw new BadRequestException('address query param is required')
    return this.ethTransfers.getTransfers(address)
  }
}
