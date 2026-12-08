import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class FileStorageService {
  private readonly logger = new Logger(FileStorageService.name);
  private readonly dataPath: string;

  constructor() {
    this.dataPath = path.join(process.cwd(), 'data');
    void this.ensureDataDirectory();
  }

  private async ensureDataDirectory(): Promise<void> {
    try {
      await fs.access(this.dataPath);
      this.logger.log(`Data directory exists: ${this.dataPath}`);
    } catch {
      await fs.mkdir(this.dataPath, { recursive: true });
      this.logger.log(`Created data directory: ${this.dataPath}`);
    }
  }

  async saveData<T>(filename: string, data: T): Promise<void> {
    const filePath = path.join(this.dataPath, filename);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    this.logger.log(`Saved data to ${filePath}`);
  }

  async loadData<T>(filename: string): Promise<T | null> {
    const filePath = path.join(this.dataPath, filename);
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content) as T;
    } catch (error) {
      if (this.isErrnoException(error) && error.code === 'ENOENT') {
        this.logger.warn(`File not found: ${filePath}`);
        return null;
      }
      throw error;
    }
  }

  async deleteData(filename: string): Promise<boolean> {
    const filePath = path.join(this.dataPath, filename);
    try {
      await fs.unlink(filePath);
      this.logger.log(`Deleted file: ${filePath}`);
      return true;
    } catch (error) {
      if (this.isErrnoException(error) && error.code === 'ENOENT') {
        return false;
      }
      throw error;
    }
  }

  async listData(): Promise<string[]> {
    try {
      const files = await fs.readdir(this.dataPath);
      return files.filter((file) => file.endsWith('.json'));
    } catch {
      return [];
    }
  }

  private isErrnoException(error: unknown): error is NodeJS.ErrnoException {
    return error instanceof Error;
  }
}
