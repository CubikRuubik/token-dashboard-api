import { Controller, Get, Query, BadRequestException } from '@nestjs/common'
import { TransfersService } from './transfers.service'

@Controller('transfers')
export class TransfersController {
  constructor(private readonly transfers: TransfersService) {}

  @Get()
  findAll(@Query('address') address: string) {
    if (!address) throw new BadRequestException('address query param is required')
    return this.transfers.findByAddress(address)
  }
}
