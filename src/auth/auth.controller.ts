import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Res,
  HttpCode,
  BadRequestException,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger'
import { FastifyReply } from 'fastify'
import { isAddress } from 'viem'
import { AuthService } from './auth.service'
import { VerifyWalletDto } from './verify-wallet.dto'

export const AUTH_COOKIE = 'access_token'
const ONE_DAY_SECONDS = 60 * 60 * 24

function authCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  }
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @ApiOperation({ summary: 'Get a single-use message to sign for the given wallet address' })
  @ApiQuery({ name: 'address', example: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045' })
  @Get('nonce')
  nonce(@Query('address') address: string) {
    if (!address || !isAddress(address)) {
      throw new BadRequestException('a valid address query param is required')
    }
    return this.auth.issueNonce(address)
  }

  @ApiOperation({ summary: 'Verify wallet signature; sets an httpOnly auth cookie' })
  @Post('verify')
  @HttpCode(200)
  async verify(@Body() dto: VerifyWalletDto, @Res({ passthrough: true }) reply: FastifyReply) {
    const { token, address } = await this.auth.verify(dto.address, dto.signature)
    // Set a cookie for direct browser/Swagger use; also return the token so a
    // BFF (the Next.js proxy) can set its own first-party cookie.
    reply.setCookie(AUTH_COOKIE, token, { ...authCookieOptions(), maxAge: ONE_DAY_SECONDS })
    return { address, token }
  }

  @ApiOperation({ summary: 'Clear the auth cookie' })
  @Post('logout')
  @HttpCode(200)
  logout(@Res({ passthrough: true }) reply: FastifyReply) {
    reply.clearCookie(AUTH_COOKIE, authCookieOptions())
    return { ok: true }
  }
}
