import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor() {}

  @Get()
  @ApiOperation({ summary: 'Check API health' })
  @ApiResponse({ status: 200, description: 'API are healthy' })
  check() {
    try {
      return {
        status: 'ok',
        time: new Date().toISOString(),
      };
    } catch (error) {
      throw new ServiceUnavailableException(
        'Check initialization failed!',
        (error as Error).message,
      );
    }
  }
}
