import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { verifyMessage } from 'viem'

export const SIGN_MESSAGE = 'Sign in to Token Dashboard'

@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService) {}

  async verify(address: string, signature: string): Promise<{ token: string }> {
    const valid = await verifyMessage({
      address: address as `0x${string}`,
      message: SIGN_MESSAGE,
      signature: signature as `0x${string}`,
    })

    if (!valid) throw new UnauthorizedException('Invalid signature')

    const token = this.jwt.sign({ sub: address.toLowerCase() })
    return { token }
  }
}
