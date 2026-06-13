import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common'
import { PrismaLibSql } from '@prisma/adapter-libsql'
import { PrismaClient } from '../generated/prisma/client'

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL! })
    super({ adapter } as any)
  }

  async onModuleInit() {
    await this.$connect()
    await this.$executeRaw`PRAGMA busy_timeout = 5000`
  }

  async onModuleDestroy() {
    await this.$disconnect()
  }
}
