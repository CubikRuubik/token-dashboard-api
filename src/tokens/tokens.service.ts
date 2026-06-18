import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateTokenDto } from './create-token.dto'

@Injectable()
export class TokensService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(chainId: number, userId: number) {
    return this.prisma.token.findMany({
      where: { chainId, userId },
      orderBy: { createdAt: 'asc' },
    })
  }

  upsert(dto: CreateTokenDto, userId: number) {
    // Normalize the address so it matches the indexer's lowercased storage.
    const address = dto.address.toLowerCase()
    return this.prisma.token.upsert({
      where: { address_chainId_userId: { address, chainId: dto.chainId, userId } },
      update: {},
      create: { ...dto, address, userId },
    })
  }

  async delete(id: number, userId: number) {
    // Scope deletion to the owner so a user can't delete another user's token.
    const { count } = await this.prisma.token.deleteMany({ where: { id, userId } })
    if (count === 0) throw new NotFoundException('Token not found')
  }
}
