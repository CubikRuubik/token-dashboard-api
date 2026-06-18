import {
  Controller,
  Get,
  Query,
  Request,
  BadRequestException,
  ForbiddenException,
  UseGuards,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiQuery, ApiCookieAuth } from '@nestjs/swagger'
import { isAddress } from 'viem'
import { JwtAuthGuard } from '../auth/jwt.guard'
import { EthTransfersService } from './eth-transfers.service'

@ApiTags('eth-transfers')
@ApiCookieAuth()
@UseGuards(JwtAuthGuard)
@Controller('eth-transfers')
export class EthTransfersController {
  constructor(private readonly ethTransfers: EthTransfersService) {}

  @ApiOperation({ summary: 'Get native ETH transfer history for your own address (session-scoped, via Alchemy)' })
  @ApiQuery({ name: 'address', example: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045', description: 'Wallet address' })
  @Get()
  getTransfers(@Query('address') address: string, @Request() req: any) {
    if (!address) throw new BadRequestException('address query param is required')
    if (!isAddress(address)) throw new BadRequestException('address must be a valid Ethereum address')
    if (req.user.sub !== address.toLowerCase()) {
      throw new ForbiddenException('Token does not match requested address')
    }
    return this.ethTransfers.getTransfers(address)
  }
}
