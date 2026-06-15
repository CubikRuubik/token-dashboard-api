import { IsString, Matches } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

const ETH_ADDRESS = /^0x[0-9a-fA-F]{40}$/
const ETH_SIGNATURE = /^0x[0-9a-fA-F]{130}$/

export class VerifyWalletDto {
  @ApiProperty({ example: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045', description: 'Wallet address' })
  @IsString()
  @Matches(ETH_ADDRESS, { message: 'address must be a valid Ethereum address' })
  address: string

  @ApiProperty({ description: 'Signature from personal_sign' })
  @IsString()
  @Matches(ETH_SIGNATURE, { message: 'signature must be a valid Ethereum signature' })
  signature: string
}
