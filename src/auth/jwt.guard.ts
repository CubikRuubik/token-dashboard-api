import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();

    // Prefer the httpOnly cookie; fall back to a Bearer header (Swagger/CLI testing).
    const cookieToken: string | null = req.cookies?.access_token ?? null;
    const auth: string = req.headers["authorization"] ?? "";
    const headerToken = auth.startsWith("Bearer ") ? auth.slice(7) : null;
    const token = cookieToken ?? headerToken;

    if (!token) throw new UnauthorizedException("Missing token");

    try {
      req.user = this.jwt.verify(token);
      return true;
    } catch {
      throw new UnauthorizedException("Invalid or expired token");
    }
  }
}
