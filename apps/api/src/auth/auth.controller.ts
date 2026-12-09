import {
  Controller,
  Post,
  Body,
  Headers,
  Inject,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from '@nestjs/passport';
import type { JwtPayload } from './strategy/jwt.strategy';

@Controller('login')
export class AuthController {
  @Inject(AuthService)
  private readonly authService: AuthService;

  @Inject(JwtService)
  private readonly jwtService: JwtService;

  @UseGuards(AuthGuard('local'))
  @Post()
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('status')
  async status(@Headers('authorization') authorization: string) {
    const token = this.getBearerToken(authorization);
    if (!token) {
      return { isValid: false };
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      return {
        isValid: this.authService.isConfiguredUsername(payload.username),
      };
    } catch {
      return { isValid: false };
    }
  }

  private getBearerToken(authorization: string | undefined) {
    const match = /^Bearer\s+(.+)$/i.exec(authorization ?? '');
    return match?.[1] ?? null;
  }
}
