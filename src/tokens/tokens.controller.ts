import {
  Controller, Get, Post, Delete,
  Query, Param, Body, Request,
  HttpCode, ParseIntPipe, BadRequestException, UseGuards,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiQuery, ApiParam, ApiCookieAuth } from '@nestjs/swagger'
import { JwtAuthGuard } from '../auth/jwt.guard'
import { TokensService } from './tokens.service'
import { CreateTokenDto } from './create-token.dto'

@ApiTags('tokens')
@ApiCookieAuth()
@UseGuards(JwtAuthGuard)
@Controller('tokens')
export class TokensController {
  constructor(private readonly tokens: TokensService) {}

  @ApiOperation({ summary: "List the authenticated user's tracked tokens for a chain" })
  @ApiQuery({ name: 'chainId', example: 11155111, description: 'EVM chain ID' })
  @Get()
  findAll(@Query('chainId') chainId: string, @Request() req: any) {
    const id = Number(chainId)
    if (!chainId || isNaN(id) || id < 1) {
      throw new BadRequestException('chainId must be a positive integer')
    }
    return this.tokens.findAll(id, req.user.uid)
  }

  @ApiOperation({ summary: 'Add a token to your watchlist (idempotent)' })
  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateTokenDto, @Request() req: any) {
    return this.tokens.upsert(dto, req.user.uid)
  }

  @ApiOperation({ summary: 'Remove a token from your watchlist' })
  @ApiParam({ name: 'id', description: 'Token database ID' })
  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    await this.tokens.delete(id, req.user.uid)
  }
}
