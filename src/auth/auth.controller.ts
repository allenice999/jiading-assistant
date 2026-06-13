import {
  Controller,
  Post,
  Body,
  Headers,
  Inject,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from '@nestjs/passport';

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
    if (
      typeof authorization === 'string' &&
      authorization.split(' ').length > 1
    ) {
      const token = authorization.split(' ')[1];
      if (await this.jwtService.verifyAsync(token)) {
        return {
          isValid: false,
        };
      }
    }
    return {
      isValid: false,
    };
  }
}
