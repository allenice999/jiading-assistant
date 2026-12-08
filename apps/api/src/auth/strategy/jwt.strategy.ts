// auth/jwt.strategy.ts
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      // 1. 从请求头中提取 Bearer Token
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // 2. 确保 token 未过期，自动拒绝过期的 token
      ignoreExpiration: false,
      // 3. 验证签名的密钥
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  // 验证通过后，这个方法会自动执行，payload 是解密后的 JWT 内容
  async validate(payload: any) {
    // 在这里，你可以根据 payload 中的 userId (sub) 去数据库查询用户是否存在
    // 如果用户已被禁用或不存在，可以在这里抛出 UnauthorizedException
    // 假设验证都通过，返回值会被自动注入到 Request 对象中（默认是 req.user）
    if (payload.username === 'alice') {
      return { username: payload.username };
    } else {
      throw new UnauthorizedException('登录失效！');
    }
  }
}
