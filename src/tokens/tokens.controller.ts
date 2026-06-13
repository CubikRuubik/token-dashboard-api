import {
  Controller, Get, Post, Delete,
  Query, Param, Body,
  HttpCode, ParseIntPipe, BadRequestException,
} from '@nestjs/common'
import { TokensService, CreateTokenDto } from './tokens.service'

@Controller('tokens')
export class TokensController {
  constructor(private readonly tokens: TokensService) {}

  @Get()
  findAll(@Query('chainId') chainId: string) {
    if (!chainId) throw new BadRequestException('chainId query param is required')
    return this.tokens.findAll(Number(chainId))
  }

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateTokenDto) {
    const { address, name, symbol, decimals, chainId } = dto
    if (!address || !name || !symbol || decimals === undefined || !chainId) {
      throw new BadRequestException('address, name, symbol, decimals, and chainId are required')
    }
    return this.tokens.upsert(dto)
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.tokens.delete(id)
  }
}
