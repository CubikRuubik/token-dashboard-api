import { Controller, Get, Query, BadRequestException } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger'
import { EthTransfersService } from './eth-transfers.service'

@ApiTags('eth-transfers')
@Controller('eth-transfers')
export class EthTransfersController {
  constructor(private readonly ethTransfers: EthTransfersService) {}

  @ApiOperation({ summary: 'Get native ETH transfer history for an address (session-scoped, via Alchemy)' })
  @ApiQuery({ name: 'address', example: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045', description: 'Wallet address' })
  @Get()
  getTransfers(@Query('address') address: string) {
    if (!address) throw new BadRequestException('address query param is required')
    return this.ethTransfers.getTransfers(address)
  }
}
