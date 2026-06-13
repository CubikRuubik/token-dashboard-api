import 'reflect-metadata'
import { config } from 'dotenv'

config()
config({ path: '.env.local', override: true })

import { NestFactory } from '@nestjs/core'
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  )

  app.enableCors({ origin: 'http://localhost:3000' })

  const port = process.env.API_PORT ?? 3001
  await app.listen(port, '0.0.0.0')
  console.log(`[api] Listening on http://localhost:${port}`)
}

bootstrap()
