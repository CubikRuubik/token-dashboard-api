import { Controller, Get, Query, BadRequestException } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger'
import { isAddress } from 'viem'
import { TransfersService } from './transfers.service'

@ApiTags('transfers')
@Controller('transfers')
export class TransfersController {
  constructor(private readonly transfers: TransfersService) {}

  @ApiOperation({ summary: 'Get ERC-20 transfer history for an address (sender or receiver)' })
  @ApiQuery({ name: 'address', example: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045', description: 'Wallet address' })
  @Get()
  findAll(@Query('address') address: string) {
    if (!address) throw new BadRequestException('address is required')
    if (!isAddress(address)) throw new BadRequestException('address must be a valid Ethereum address')
    return this.transfers.findByAddress(address)
  }
}
