import { Global, Module } from '@nestjs/common';
import { FileStorageService } from './services/file-storage.service';

@Global() // 全局模块，其他模块可以直接使用
@Module({
  providers: [FileStorageService],
  exports: [FileStorageService],
})
export class DataModule {}
