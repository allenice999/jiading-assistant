import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  const createController = () => {
    const jwtService = new JwtService({ secret: 'test-secret' });
    const authService = new AuthService(
      jwtService,
      new ConfigService({
        AUTH_USERNAME: 'test-user',
        AUTH_PASSWORD: 'test-password',
      }),
    );
    const controller = new AuthController();
    Object.assign(controller, {
      authService,
      jwtService,
    });

    return { controller, jwtService };
  };

  it('rejects an invalid bearer token without throwing', async () => {
    const { controller } = createController();

    await expect(controller.status('Bearer invalid-token')).resolves.toEqual({
      isValid: false,
    });
  });

  it('reports a valid bearer token as valid', async () => {
    const { controller, jwtService } = createController();
    const token = await jwtService.signAsync({ username: 'test-user' });

    await expect(controller.status(`Bearer ${token}`)).resolves.toEqual({
      isValid: true,
    });
  });

  it('rejects a valid token issued for another configured user', async () => {
    const { controller, jwtService } = createController();
    const token = await jwtService.signAsync({ username: 'other-user' });

    await expect(controller.status(`Bearer ${token}`)).resolves.toEqual({
      isValid: false,
    });
  });
});
