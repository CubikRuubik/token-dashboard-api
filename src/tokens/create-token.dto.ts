import { IsString, IsInt, IsNotEmpty, Min, Matches, MinLength, MaxLength } from 'class-validator'
import { Type } from 'class-transformer'
import { ApiProperty } from '@nestjs/swagger'

const ETH_ADDRESS = /^0x[0-9a-fA-F]{40}$/

export class CreateTokenDto {
  @ApiProperty({ example: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', description: 'ERC-20 contract address' })
  @IsString()
  @Matches(ETH_ADDRESS, { message: 'address must be a valid Ethereum address' })
  address: string

  @ApiProperty({ example: 'USD Coin' })
  @IsString() @IsNotEmpty() @MinLength(1) @MaxLength(100)
  name: string

  @ApiProperty({ example: 'USDC' })
  @IsString() @IsNotEmpty() @MinLength(1) @MaxLength(20)
  symbol: string

  @ApiProperty({ example: 6, description: 'Token decimal places' })
  @Type(() => Number) @IsInt() @Min(0)
  decimals: number

  @ApiProperty({ example: 11155111, description: 'EVM chain ID (11155111 = Sepolia)' })
  @Type(() => Number) @IsInt() @Min(1)
  chainId: number
}
