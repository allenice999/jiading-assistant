import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AUTH_PASSWORD_KEY, AUTH_USERNAME_KEY } from 'src/common/consts';

@Injectable()
export class AuthService {
  private readonly username: string;
  private readonly password: string;

  constructor(
    private readonly jwtService: JwtService,
    configService: ConfigService,
  ) {
    const username = configService.get<string>(AUTH_USERNAME_KEY);
    const password = configService.get<string>(AUTH_PASSWORD_KEY);

    if (!username || !password) {
      throw new Error(
        `${AUTH_USERNAME_KEY} and ${AUTH_PASSWORD_KEY} must be defined in environment variables`,
      );
    }

    this.username = username;
    this.password = password;
  }

  async login(loginDto: LoginDto) {
    if (this.validateUser(loginDto.username, loginDto.password)) {
      try {
        const token = await this.jwtService.signAsync({
          username: loginDto.username,
        });
        return { token };
      } catch {
        throw new UnauthorizedException('用户名或密码错误');
      }
    } else {
      throw new UnauthorizedException('用户名或密码错误');
    }
  }

  validateUser(username: string, password: string) {
    return username === this.username && password === this.password;
  }

  isConfiguredUsername(username: string) {
    return username === this.username;
  }
}
