import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { verifyMessage } from 'viem'
import { PrismaService } from '../prisma/prisma.service'

export const SIGN_MESSAGE = 'Sign in to Token Dashboard'

@Injectable()
export class AuthService {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async verify(address: string, signature: string): Promise<{ token: string }> {
    const valid = await verifyMessage({
      address: address as `0x${string}`,
      message: SIGN_MESSAGE,
      signature: signature as `0x${string}`,
    })

    if (!valid) throw new UnauthorizedException('Invalid signature')

    const normalized = address.toLowerCase()

    // Persist the wallet so the indexer knows which transfers to keep.
    await this.prisma.user.upsert({
      where: { address: normalized },
      update: {},
      create: { address: normalized },
    })

    const token = this.jwt.sign({ sub: normalized })
    return { token }
  }
}
