import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { TOKEN_REPO, TokenRepository } from '../db/contracts/token.repository'
import { CreateTokenDto } from './create-token.dto'

@Injectable()
export class TokensService {
  constructor(@Inject(TOKEN_REPO) private readonly tokens: TokenRepository) {}

  findAll(chainId: number, userId: string) {
    return this.tokens.listByOwner(userId, chainId)
  }

  upsert(dto: CreateTokenDto, userId: string) {
    // Address normalization happens inside the repository.
    return this.tokens.upsert({ ...dto, userId })
  }

  async delete(id: string, userId: string) {
    const ok = await this.tokens.deleteOwned(id, userId)
    if (!ok) throw new NotFoundException('Token not found')
  }
}
