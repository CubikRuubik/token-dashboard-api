import { Controller, Get, Query, BadRequestException } from '@nestjs/common'
import { isAddress } from 'viem'
import { TransfersService } from './transfers.service'

@Controller('transfers')
export class TransfersController {
  constructor(private readonly transfers: TransfersService) {}

  @Get()
  findAll(@Query('address') address: string) {
    if (!address) throw new BadRequestException('address is required')
    if (!isAddress(address)) throw new BadRequestException('address must be a valid Ethereum address')
    return this.transfers.findByAddress(address)
  }
}
