import {
  Controller,
  Get,
  Query,
  Request,
  BadRequestException,
  ForbiddenException,
  UseGuards,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { isAddress } from "viem";
import { JwtAuthGuard } from "../auth/jwt.guard";
import { TransfersService } from "./transfers.service";

@ApiTags("transfers")
@Controller("transfers")
export class TransfersController {
  constructor(private readonly transfers: TransfersService) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary:
      "Get ERC-20 transfer history — only accessible with a valid JWT for the requested address",
  })
  @ApiQuery({
    name: "address",
    example: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
    description: "Wallet address",
  })
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query("address") address: string, @Request() req: any) {
    if (!address) throw new BadRequestException("address is required");
    if (!isAddress(address))
      throw new BadRequestException("address must be a valid Ethereum address");
    if (req.user.sub !== address.toLowerCase())
      throw new ForbiddenException("Token does not match requested address");
    return this.transfers.findByAddress(address);
  }
}
