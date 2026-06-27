import { Inject, Injectable, OnModuleInit } from '@nestjs/common'
import { createPublicClient, webSocket, erc20Abi, formatUnits } from 'viem'
import { sepolia } from 'viem/chains'
import { TOKEN_REPO, TokenRepository } from '../db/contracts/token.repository'
import { TRANSFER_REPO, TransferRepository } from '../db/contracts/transfer.repository'
import { USER_REPO, UserRepository } from '../db/contracts/user.repository'

@Injectable()
export class IndexerService implements OnModuleInit {
  private readonly watching = new Set<string>()
  private readonly unwatchers = new Map<string, Array<() => void>>()
  private readonly decimalsCache = new Map<string, number>()
  private userAddresses: `0x${string}`[] = []
  private userKey = ''
  private client: ReturnType<typeof createPublicClient>

  constructor(
    @Inject(TOKEN_REPO) private readonly tokens: TokenRepository,
    @Inject(TRANSFER_REPO) private readonly transfers: TransferRepository,
    @Inject(USER_REPO) private readonly users: UserRepository,
  ) {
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
    if (this.userAddresses.length === 0) return
    this.watching.add(tokenAddress)

    const address = tokenAddress as `0x${string}`
    const users = this.userAddresses

    let decimals = this.decimalsCache.get(tokenAddress)
    if (decimals === undefined) {
      try {
        decimals = await this.client.readContract({ address, abi: erc20Abi, functionName: 'decimals' })
        this.decimalsCache.set(tokenAddress, decimals)
      } catch (err) {
        console.error(`[indexer] Failed to read decimals for ${address}:`, (err as Error).message)
        this.watching.delete(tokenAddress)
        return
      }
    }

    const handleLogs = async (logs: any[]) => {
      for (const log of logs) {
        const { from, to, value } = log.args
        if (!from || !to || value === undefined || !log.transactionHash) continue

        const amount = formatUnits(value, decimals!)
        const txHash = log.transactionHash

        const exists = await this.transfers.existsByTxHash(txHash)

        // The repository lowercases addresses before storing.
        await this.transfers.saveIfNew({ tokenAddress: address, from, to, amount, txHash })

        if (!exists) {
          console.log(`[indexer] ${from.slice(0, 8)}… → ${to.slice(0, 8)}… ${amount}`)
        }
      }
    }

    const onError = (error: Error) => {
      console.error(`[indexer] WebSocket error for ${address}:`, error.message)
    }

    // viem ANDs `from` and `to` when both are set on one watcher, so to capture
    // transfers where a user wallet is the sender OR the recipient we need two
    // separate subscriptions — each passed the full list of user wallets.
    const unwatchFrom = this.client.watchContractEvent({
      address,
      abi: erc20Abi,
      eventName: 'Transfer',
      args: { from: users },
      onLogs: handleLogs,
      onError,
    })

    const unwatchTo = this.client.watchContractEvent({
      address,
      abi: erc20Abi,
      eventName: 'Transfer',
      args: { to: users },
      onLogs: handleLogs,
      onError,
    })

    this.unwatchers.set(tokenAddress, [unwatchFrom, unwatchTo])
    console.log(`[indexer] Watching ${address} for ${users.length} wallet(s)`)
  }

  private unsubscribe(tokenAddress: string) {
    this.unwatchers.get(tokenAddress)?.forEach(fn => fn())
    this.unwatchers.delete(tokenAddress)
    this.watching.delete(tokenAddress)
    console.log(`[indexer] Stopped watching ${tokenAddress}`)
  }

  private async syncTokens() {
    const [tokenAddresses, userAddresses] = await Promise.all([
      this.tokens.distinctAddresses(),
      this.users.listAddresses(),
    ])

    this.userAddresses = userAddresses.map(a => a.toLowerCase() as `0x${string}`).sort()
    const newUserKey = this.userAddresses.join(',')

    // Subscription filters are fixed when the watcher is created, so a change to
    // the set of user wallets means every existing watcher carries a stale filter.
    // Tear them all down so they get rebuilt below with the current wallet list.
    if (newUserKey !== this.userKey) {
      for (const addr of [...this.watching]) this.unsubscribe(addr)
      this.userKey = newUserKey
    }

    const activeAddresses = new Set(tokenAddresses)
    for (const addr of this.watching) {
      if (!activeAddresses.has(addr)) this.unsubscribe(addr)
    }

    if (this.userAddresses.length === 0) {
      if (this.watching.size === 0) console.log('[indexer] No users yet — not indexing.')
      return
    }

    const fresh = tokenAddresses.filter(a => !this.watching.has(a))
    for (const addr of fresh) await this.startWatching(addr)

    if (this.watching.size === 0) {
      console.log('[indexer] No tokens yet — waiting...')
    }
  }
}
