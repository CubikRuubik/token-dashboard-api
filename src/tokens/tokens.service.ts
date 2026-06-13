import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

export type CreateTokenDto = {
  address: string
  name: string
  symbol: string
  decimals: number
  chainId: number
}

@Injectable()
export class TokensService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(chainId: number) {
    return this.prisma.token.findMany({
      where: { chainId },
      orderBy: { createdAt: 'asc' },
    })
  }

  upsert(dto: CreateTokenDto) {
    return this.prisma.token.upsert({
      where: { address_chainId: { address: dto.address, chainId: dto.chainId } },
      update: {},
      create: dto,
    })
  }

  delete(id: number) {
    return this.prisma.token.delete({ where: { id } })
  }
}
