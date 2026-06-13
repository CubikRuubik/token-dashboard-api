import { Injectable, OnModuleInit } from '@nestjs/common'

type AlchemyTransfer = {
  blockNum: string
  hash: string
  from: string
  to: string | null
  value: number | null
  metadata?: { blockTimestamp?: string }
}

@Injectable()
export class EthTransfersService implements OnModuleInit {
  private sessionFromBlock: string | null = null
  private httpUrl: string

  onModuleInit() {
    const wsUrl = process.env.ALCHEMY_WS_URL
    if (!wsUrl) throw new Error('ALCHEMY_WS_URL is required')
    this.httpUrl = wsUrl.replace('wss://', 'https://')
  }

  private async getSessionFromBlock(): Promise<string | null> {
    if (this.sessionFromBlock) return this.sessionFromBlock
    try {
      const res = await fetch(this.httpUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', method: 'eth_blockNumber', params: [], id: 0 }),
      })
      const data = await res.json()
      this.sessionFromBlock = data.result as string
      console.log(`[eth-transfers] Session start block: ${parseInt(this.sessionFromBlock, 16)}`)
    } catch {
      // proceed without fromBlock filter
    }
    return this.sessionFromBlock
  }

  private async fetchTransfers(params: Record<string, string>): Promise<AlchemyTransfer[]> {
    const fromBlock = await this.getSessionFromBlock()
    const payload: Record<string, unknown> = {
      ...params,
      category: ['external'],
      excludeZeroValue: true,
      maxCount: '0x32',
    }
    if (fromBlock) payload.fromBlock = fromBlock

    const res = await fetch(this.httpUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: 1, jsonrpc: '2.0', method: 'alchemy_getAssetTransfers', params: [payload] }),
    })
    const data = await res.json()
    return (data.result?.transfers ?? []) as AlchemyTransfer[]
  }

  async getTransfers(address: string) {
    const [sent, received] = await Promise.all([
      this.fetchTransfers({ fromAddress: address }),
      this.fetchTransfers({ toAddress: address }),
    ])

    const seen = new Set<string>()
    const merged = [...sent, ...received].filter(t => {
      if (seen.has(t.hash)) return false
      seen.add(t.hash)
      return true
    })

    merged.sort((a, b) => parseInt(b.blockNum, 16) - parseInt(a.blockNum, 16))

    return merged.map(t => ({
      id: t.hash,
      tokenAddress: 'ETH',
      symbol: 'ETH',
      from: t.from,
      to: t.to ?? '',
      amount: (t.value ?? 0).toFixed(6),
      txHash: t.hash,
      createdAt: t.metadata?.blockTimestamp ?? new Date().toISOString(),
    }))
  }
}
