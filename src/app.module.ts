import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './health/health.module';
import { SrtModule } from './srt/srt.module';

@Module({
  imports: [ConfigModule.forRoot(), HealthModule, SrtModule],
})
export class AppModule {}
