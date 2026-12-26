import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { HealthService } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Cek status API & koneksi PostgreSQL' })
  @ApiResponse({
    status: 200,
    description: 'Service berjalan normal',
    schema: {
      example: {
        statusCode: 200,
        msg: 'OK',
        data: {
          service: 'sarasehat-api',
          environment: 'development',
          timezone: 'Asia/Jakarta',
          database: 'up',
          timestamp: '2026-12-26T06:30:00.000Z',
        },
        err: null,
      },
    },
  })
  async check() {
    return this.healthService.check();
  }
}
