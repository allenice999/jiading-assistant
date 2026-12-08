import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ResponseData } from '../classes/response.class';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ResponseData<T>
> {
  intercept(
    _: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ResponseData<T>> {
    return next.handle().pipe(
      map((data) => {
        // 如果已经是响应格式，直接返回
        if (data instanceof ResponseData) {
          return data as ResponseData<T>;
        }
        return ResponseData.success<T>(data, 'success');
      }),
    );
  }
}
