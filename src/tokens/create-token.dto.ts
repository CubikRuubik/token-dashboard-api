import { IsString, IsInt, IsNotEmpty, Min, Matches, MinLength, MaxLength } from 'class-validator'
import { Type } from 'class-transformer'

const ETH_ADDRESS = /^0x[0-9a-fA-F]{40}$/

export class CreateTokenDto {
  @IsString()
  @Matches(ETH_ADDRESS, { message: 'address must be a valid Ethereum address' })
  address: string

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(100)
  name: string

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(20)
  symbol: string

  @Type(() => Number)
  @IsInt()
  @Min(0)
  decimals: number

  @Type(() => Number)
  @IsInt()
  @Min(1)
  chainId: number
}
