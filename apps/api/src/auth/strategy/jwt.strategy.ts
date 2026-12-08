// auth/jwt.strategy.ts
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AUTH_USERNAME_KEY } from 'src/common/consts';

export interface JwtPayload {
  username: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly expectedUsername: string;

  constructor(configService: ConfigService) {
    const secret = configService.get<string>('JWT_SECRET');
    const expectedUsername = configService.get<string>(AUTH_USERNAME_KEY);

    if (!secret || !expectedUsername) {
      throw new Error(
        `JWT_SECRET and ${AUTH_USERNAME_KEY} must be defined in environment variables`,
      );
    }

    super({
      // 1. 从请求头中提取 Bearer Token
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // 2. 确保 token 未过期，自动拒绝过期的 token
      ignoreExpiration: false,
      // 3. 验证签名的密钥
      secretOrKey: secret,
    });

    this.expectedUsername = expectedUsername;
  }

  // 验证通过后，这个方法会自动执行，payload 是解密后的 JWT 内容
  validate(payload: JwtPayload) {
    if (payload.username === this.expectedUsername) {
      return { username: payload.username };
    }

    throw new UnauthorizedException('登录失效！');
  }
}
