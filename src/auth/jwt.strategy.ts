import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  /**
   * Validates the token and enforces that the user must be an ADMIN.
   */
  async validate(payload: JwtPayload) {
    // 1. Verify the user exists in the database
    const user = await this.prisma.user.findUnique({
      where: { id: parseInt(payload.sub, 10) },
    });

    // 2. Safety check: User must exist
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    // 3. STRICT REQUIREMENT: User must have ADMIN role
    // Since you want only Admin for now, this blocks anyone else at the strategy level.
    if (user.role !== Role.ADMIN) {
      throw new UnauthorizedException(
        'Access restricted to administrators only',
      );
    }

    // Return the user; this is what request.user becomes
    return user;
  }
}
