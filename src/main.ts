import 'reflect-metadata'
import { config } from 'dotenv'

config()
config({ path: '.env.local', override: true })

import { NestFactory } from '@nestjs/core'
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify'
import { ValidationPipe } from '@nestjs/common'
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'
import fastifyCookie from '@fastify/cookie'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  )

  // Required to read/write the httpOnly auth cookie.
  await app.register(fastifyCookie as any)

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  // credentials:true so the browser sends/stores the auth cookie; origin must be explicit (not '*').
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    credentials: true,
  })

  const document = SwaggerModule.createDocument(app, new DocumentBuilder()
    .setTitle('Token Dashboard API')
    .setDescription('Transfer history and token management for the Token Dashboard.')
    .setVersion('1.0')
    .addCookieAuth('access_token')
    .build()
  )
  SwaggerModule.setup('api/docs', app, document)

  const port = Number(process.env.API_PORT ?? 3001)
  await app.listen({ port, host: '0.0.0.0' })
  console.log(`[api] Listening on http://localhost:${port}`)
  console.log(`[api] Swagger docs at http://localhost:${port}/api/docs`)
}

bootstrap()
