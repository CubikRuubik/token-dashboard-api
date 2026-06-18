import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { randomBytes } from 'crypto'
import { verifyMessage } from 'viem'
import { PrismaService } from '../prisma/prisma.service'

const NONCE_TTL_MS = 5 * 60 * 1000 // 5 minutes

// The exact string the wallet signs. Includes the single-use nonce so a captured
// signature can't be replayed once the nonce is consumed.
function buildSignMessage(nonce: string): string {
  return `Sign in to Token Dashboard\n\nNonce: ${nonce}`
}

@Injectable()
export class AuthService {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  // Issue a fresh single-use nonce for the address and return the message to sign.
  async issueNonce(address: string): Promise<{ message: string }> {
    const normalized = address.toLowerCase()
    const nonce = randomBytes(16).toString('hex')
    const expiresAt = new Date(Date.now() + NONCE_TTL_MS)

    await this.prisma.authNonce.upsert({
      where: { address: normalized },
      update: { nonce, expiresAt },
      create: { address: normalized, nonce, expiresAt },
    })

    return { message: buildSignMessage(nonce) }
  }

  // Verify the signature against the stored nonce, consume it (single use), and mint a JWT.
  async verify(address: string, signature: string): Promise<{ token: string; address: string }> {
    const normalized = address.toLowerCase()

    const record = await this.prisma.authNonce.findUnique({ where: { address: normalized } })
    if (!record) {
      throw new UnauthorizedException('No nonce issued for this address — request one via GET /auth/nonce first')
    }
    if (record.expiresAt < new Date()) {
      await this.prisma.authNonce.delete({ where: { address: normalized } }).catch(() => {})
      throw new UnauthorizedException('Nonce expired — request a new one')
    }

    // verifyMessage throws on a malformed signature; treat any failure as invalid.
    let valid = false
    try {
      valid = await verifyMessage({
        address: address as `0x${string}`,
        message: buildSignMessage(record.nonce),
        signature: signature as `0x${string}`,
      })
    } catch {
      valid = false
    }
    if (!valid) throw new UnauthorizedException('Invalid signature')

    // Consume the nonce so the same signature can never be reused.
    await this.prisma.authNonce.delete({ where: { address: normalized } }).catch(() => {})

    const user = await this.prisma.user.upsert({
      where: { address: normalized },
      update: {},
      create: { address: normalized },
    })

    const token = this.jwt.sign({ sub: normalized, uid: user.id })
    return { token, address: normalized }
  }
}
