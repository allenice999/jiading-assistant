// common/filters/http-exception.filter.ts
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { inspect } from 'node:util';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = '服务器内部错误';
    let code = 500;

    // 处理已知异常
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      const fallbackMessage = this.getMessage(
        exceptionResponse,
        exception.message,
      );

      // 映射业务状态码
      switch (status) {
        case HttpStatus.UNAUTHORIZED:
          code = 401;
          message = this.getMessage(exceptionResponse, '未授权');
          break;
        case HttpStatus.FORBIDDEN:
          code = 403;
          message = this.getMessage(exceptionResponse, '无权限');
          break;
        case HttpStatus.NOT_FOUND:
          code = 404;
          message = this.getMessage(exceptionResponse, '资源不存在');
          break;
        case HttpStatus.BAD_REQUEST:
          code = 400;
          message = this.getMessage(exceptionResponse, '请求参数错误');
          break;
        default:
          code = status;
          message = fallbackMessage;
      }
    }

    const logMessage =
      exception instanceof Error
        ? (exception.stack ?? exception.message)
        : inspect(exception);
    this.logger.error(logMessage);

    // 返回对应的HTTP状态码（不是固定200）
    response.status(status).json({
      code: code,
      message: message,
      data: null,
    });
  }

  private getMessage(response: string | object, fallback: string): string {
    if (typeof response === 'string') {
      return response;
    }

    if ('message' in response) {
      const message = response.message;
      if (Array.isArray(message)) {
        return message.map(String).join(', ');
      }
      if (typeof message === 'string') {
        return message;
      }
    }

    return fallback;
  }
}
