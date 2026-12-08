import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  const createStrategy = () =>
    new JwtStrategy(
      new ConfigService({
        JWT_SECRET: 'test-secret',
        AUTH_USERNAME: 'test-user',
      }),
    );

  const validate = (strategy: JwtStrategy, username: string) =>
    Promise.resolve().then(() => strategy.validate({ username }));

  it('accepts the username configured in environment variables', async () => {
    const strategy = createStrategy();

    await expect(validate(strategy, 'test-user')).resolves.toEqual({
      username: 'test-user',
    });
  });

  it('rejects a token issued for another username', async () => {
    const strategy = createStrategy();

    await expect(validate(strategy, 'other-user')).rejects.toThrow(
      '登录失效！',
    );
  });
});
