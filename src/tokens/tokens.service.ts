import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateTokenDto } from './create-token.dto'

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
