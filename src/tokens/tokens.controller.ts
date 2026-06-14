import {
  Controller, Get, Post, Delete,
  Query, Param, Body,
  HttpCode, ParseIntPipe, BadRequestException,
} from '@nestjs/common'
import { isAddress } from 'viem'
import { TokensService } from './tokens.service'
import { CreateTokenDto } from './create-token.dto'

@Controller('tokens')
export class TokensController {
  constructor(private readonly tokens: TokensService) {}

  @Get()
  findAll(@Query('chainId') chainId: string) {
    const id = Number(chainId)
    if (!chainId || isNaN(id) || id < 1) {
      throw new BadRequestException('chainId must be a positive integer')
    }
    return this.tokens.findAll(id)
  }

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateTokenDto) {
    return this.tokens.upsert(dto)
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.tokens.delete(id)
  }
}
