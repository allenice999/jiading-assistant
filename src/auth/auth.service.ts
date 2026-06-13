import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import md5 from 'src/utils/md5';
import { PWD } from 'src/common/consts';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async login(loginDto: LoginDto) {
    if (loginDto.username === 'alice' && md5(loginDto.password) === PWD) {
      try {
        const token = await this.jwtService.signAsync({
          username: loginDto.username,
        });
        return { token };
      } catch (e) {
        throw new UnauthorizedException('用户名或密码错误');
      }
    } else {
      throw new UnauthorizedException('用户名或密码错误');
    }
  }

  validateUser(username: string, password: string) {
    return username === 'alice' && md5(password) === PWD;
  }
}
