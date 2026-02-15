/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  Controller,
  Post,
  Body,
  Get,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto } from '../dto/auth.dto';
import { Roles } from './roles.decorator';
import { Role } from '@prisma/client';
import { Public } from './public.decorator';

/**
 * Controller handling authentication and authorization requests.
 * Global Guards (AuthGuard and RolesGuard) are applied automatically.
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Public: Anyone can create an account.
   */
  @Public()
  @Post('register')
  async register(@Body() dto: AuthDto) {
    return this.authService.register(dto.email, dto.password);
  }

  /**
   * Public: Authenticates user credentials and returns a JWT.
   */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: AuthDto) {
    return this.authService.login(dto.email, dto.password);
  }

  /**
   * Protected: Automatically requires valid JWT and specifically the ADMIN role.
   */
  @Get('admin-test')
  @Roles(Role.ADMIN)
  testAdminAccess() {
    return {
      message: 'Administrative access verified: Access granted.',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Protected: Automatically requires a valid JWT.
   * (No @Roles decorator means any authenticated user can enter).
   */
  @Get('user-test')
  testGeneralAccess() {
    return {
      message: 'Authentication successful: Access granted.',
      timestamp: new Date().toISOString(),
    };
  }
}
