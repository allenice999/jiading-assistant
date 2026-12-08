import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

describe('AuthService', () => {
  const createService = (
    config: Record<string, string | undefined> = {
      AUTH_USERNAME: 'test-user',
      AUTH_PASSWORD: 'test-password',
    },
  ) => {
    const jwtService = new JwtService({
      secret: 'test-secret',
      signOptions: { expiresIn: '1h' },
    });
    const configService = new ConfigService(config);

    return {
      service: new AuthService(jwtService, configService),
      jwtService,
    };
  };

  it('validates credentials from environment configuration', () => {
    const { service } = createService();

    expect(service.validateUser('test-user', 'test-password')).toBe(true);
  });

  it('rejects credentials that do not match environment configuration', () => {
    const { service } = createService();

    expect(service.validateUser('test-user', 'wrong-password')).toBe(false);
    expect(service.validateUser('wrong-user', 'test-password')).toBe(false);
  });

  it('issues a token for configured credentials', async () => {
    const { service, jwtService } = createService();

    const result = await service.login({
      username: 'test-user',
      password: 'test-password',
    });

    await expect(jwtService.verifyAsync(result.token)).resolves.toMatchObject({
      username: 'test-user',
    });
  });

  it.each(['AUTH_USERNAME', 'AUTH_PASSWORD'])(
    'fails fast when %s is missing',
    (missingKey) => {
      const config = {
        AUTH_USERNAME: 'test-user',
        AUTH_PASSWORD: 'test-password',
      };
      delete config[missingKey as keyof typeof config];

      expect(() => createService(config)).toThrow(
        'AUTH_USERNAME and AUTH_PASSWORD must be defined in environment variables',
      );
    },
  );
});
