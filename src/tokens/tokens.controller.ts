import {
  Controller, Get, Post, Delete,
  Query, Param, Body,
  HttpCode, ParseIntPipe, BadRequestException,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiQuery, ApiParam } from '@nestjs/swagger'
import { isAddress } from 'viem'
import { TokensService } from './tokens.service'
import { CreateTokenDto } from './create-token.dto'

@ApiTags('tokens')
@Controller('tokens')
export class TokensController {
  constructor(private readonly tokens: TokensService) {}

  @ApiOperation({ summary: 'List all tracked tokens for a chain' })
  @ApiQuery({ name: 'chainId', example: 11155111, description: 'EVM chain ID' })
  @Get()
  findAll(@Query('chainId') chainId: string) {
    const id = Number(chainId)
    if (!chainId || isNaN(id) || id < 1) {
      throw new BadRequestException('chainId must be a positive integer')
    }
    return this.tokens.findAll(id)
  }

  @ApiOperation({ summary: 'Add a token to the watchlist (idempotent)' })
  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateTokenDto) {
    return this.tokens.upsert(dto)
  }

  @ApiOperation({ summary: 'Remove a token from the watchlist' })
  @ApiParam({ name: 'id', description: 'Token database ID' })
  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.tokens.delete(id)
  }
}
