import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { EnvironmentVariables } from './main.env';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService =
    app.get<ConfigService<EnvironmentVariables>>(ConfigService);
  const port = configService.get<number>('PORT', 3000);
  const swaggerEnabled = configService.get<boolean>('SWAGGER_ENABLED', false);
  const swaggerUri = configService.get<string>('SWAGGER_URI', '/api/docs');

  // Setup Swagger documentation if enabled
  if (swaggerEnabled) {
    const config = new DocumentBuilder()
      .setTitle('NestJS Boilerplate')
      .setDescription('NestJS Boilerplate API documentation')
      .setVersion('1.0')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(
      swaggerUri.startsWith('/') ? swaggerUri.substring(1) : swaggerUri,
      app,
      document,
    );
  }

  // Start the application
  await app.listen(port);
}

bootstrap().catch((err) => {
  console.error('Failed to start application:', err);
  process.exit(1);
});
