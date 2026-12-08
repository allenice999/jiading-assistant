import { Global, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ContractModule } from './contract/contract.module';
import { JwtModule } from '@nestjs/jwt';
import { DataModule } from './data/data.module';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // 全局可用，无需在其他模块再导入
      envFilePath: '.env', // 指定环境文件路径（默认为 .env）
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule], // 导入 ConfigModule 才能注入 ConfigService
      useFactory: async (configService: ConfigService) => {
        const secret = configService.get('JWT_SECRET');

        if (!secret) {
          throw new Error('JWT_SECRET is not defined in environment variables');
        }
        return {
          secret: secret, // 从环境变量读取
          signOptions: {
            expiresIn: '36500d',
          },
        };
      },
      inject: [ConfigService], // 注入 ConfigService
    }),
    AuthModule,
    ContractModule,
    DataModule,
  ],
  controllers: [AppController],
  providers: [AppService],
  exports: [JwtModule],
})
export class AppModule {}
