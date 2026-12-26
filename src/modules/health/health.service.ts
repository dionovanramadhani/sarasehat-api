import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class HealthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async check() {
    let databaseStatus: 'up' | 'down' = 'up';

    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      databaseStatus = 'down';
    }

    return {
      service: 'sarasehat-api',
      environment: this.configService.get<string>('NODE_ENV', 'development'),
      timezone: this.configService.get<string>('APP_TIMEZONE', 'Asia/Jakarta'),
      database: databaseStatus,
      timestamp: new Date().toISOString(),
    };
  }
}
