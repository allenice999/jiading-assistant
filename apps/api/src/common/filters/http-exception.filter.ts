// common/filters/http-exception.filter.ts
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = '服务器内部错误';
    let code = 500;

    // 处理已知异常
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      // 映射业务状态码
      switch (status) {
        case HttpStatus.UNAUTHORIZED:
          code = 401;
          message = exceptionResponse['message'] || '未授权';
          break;
        case HttpStatus.FORBIDDEN:
          code = 403;
          message = exceptionResponse['message'] || '无权限';
          break;
        case HttpStatus.NOT_FOUND:
          code = 404;
          message = exceptionResponse['message'] || '资源不存在';
          break;
        case HttpStatus.BAD_REQUEST:
          code = 400;
          message = exceptionResponse['message'] || '请求参数错误';
          break;
        default:
          code = status;
          message = exceptionResponse['message'] || exception.message;
      }
    }
    console.log(exception);
    // 返回对应的HTTP状态码（不是固定200）
    response.status(status).json({
      code: code,
      message: message,
      data: null,
    });
  }
}
