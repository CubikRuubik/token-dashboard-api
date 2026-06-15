import { Controller, Post, Body, HttpCode } from '@nestjs/common'
import { ApiTags, ApiOperation } from '@nestjs/swagger'
import { AuthService } from './auth.service'
import { VerifyWalletDto } from './verify-wallet.dto'

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @ApiOperation({ summary: 'Verify wallet signature and receive a JWT' })
  @Post('verify')
  @HttpCode(200)
  verify(@Body() dto: VerifyWalletDto) {
    return this.auth.verify(dto.address, dto.signature)
  }
}
