import { IResponse } from '../interfaces/response.interface';

export class ResponseData<T = any> implements IResponse<T> {
  code: number;
  message: string;
  data: T;

  constructor(data: T, message: string = 'success', code: number = 200) {
    this.code = code;
    this.message = message;
    this.data = data;
  }

  static success<T>(data: T, message: string = 'success'): ResponseData<T> {
    return new ResponseData<T>(data, message, 200);
  }

  static error(
    message: string = 'error',
    code: number = 500,
  ): ResponseData<null> {
    return new ResponseData<null>(null, message, code);
  }
}
