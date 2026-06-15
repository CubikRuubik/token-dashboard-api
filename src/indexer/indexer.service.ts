import { Injectable, OnModuleInit } from '@nestjs/common'
import { createPublicClient, webSocket, erc20Abi, formatUnits } from 'viem'
import { sepolia } from 'viem/chains'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class IndexerService implements OnModuleInit {
  private readonly watching = new Set<string>()
  private readonly unwatchers = new Map<string, () => void>()
  private client: ReturnType<typeof createPublicClient>

  constructor(private readonly prisma: PrismaService) {
    const wsUrl = process.env.ALCHEMY_WS_URL
    if (!wsUrl) throw new Error('ALCHEMY_WS_URL is required')
    this.client = createPublicClient({ chain: sepolia, transport: webSocket(wsUrl) })
  }

  async onModuleInit() {
    await this.syncTokens()
    setInterval(() => this.syncTokens(), 30_000)
    console.log('[indexer] Running.')
  }

  private async startWatching(tokenAddress: string) {
    if (this.watching.has(tokenAddress)) return
    this.watching.add(tokenAddress)

    const address = tokenAddress as `0x${string}`
    let decimals: number

    try {
      decimals = await this.client.readContract({ address, abi: erc20Abi, functionName: 'decimals' })
    } catch (err) {
      console.error(`[indexer] Failed to read decimals for ${address}:`, (err as Error).message)
      this.watching.delete(tokenAddress)
      return
    }

    console.log(`[indexer] Watching ${address} (decimals: ${decimals})`)

    const unwatch = this.client.watchContractEvent({
      address,
      abi: erc20Abi,
      eventName: 'Transfer',
      onLogs: async (logs) => {
        for (const log of logs) {
          const { from, to, value } = log.args
          if (!from || !to || value === undefined || !log.transactionHash) continue

          const amount = formatUnits(value, decimals)
          const txHash = log.transactionHash

          const exists = await this.prisma.transfer.findUnique({ where: { txHash }, select: { id: true } })

          await this.prisma.transfer.upsert({
            where: { txHash },
            update: {},
            create: { tokenAddress: address, from, to, amount, txHash },
          })

          if (!exists) {
            console.log(`[indexer] ${from.slice(0, 8)}… → ${to.slice(0, 8)}… ${amount}`)
          }
        }
      },
      onError: (error) => {
        console.error(`[indexer] WebSocket error for ${address}:`, error.message)
      },
    })

    this.unwatchers.set(tokenAddress, unwatch)
  }

  private unsubscribe(tokenAddress: string) {
    this.unwatchers.get(tokenAddress)?.()
    this.unwatchers.delete(tokenAddress)
    this.watching.delete(tokenAddress)
    console.log(`[indexer] Stopped watching ${tokenAddress}`)
  }

  private async syncTokens() {
    const tokens = await this.prisma.token.findMany()
    const activeAddresses = new Set(tokens.map(t => t.address))

    for (const addr of this.watching) {
      if (!activeAddresses.has(addr)) this.unsubscribe(addr)
    }

    const fresh = tokens.filter(t => !this.watching.has(t.address))
    for (const token of fresh) await this.startWatching(token.address)

    if (this.watching.size === 0) {
      console.log('[indexer] No tokens yet — waiting...')
    }
  }
}
