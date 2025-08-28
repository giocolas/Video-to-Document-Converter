import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { EnvironmentVariables } from './main.env';
import { Request, Response, NextFunction } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // Configure express to handle text/plain content-type
  app.use('/srt/index', (req: Request, res: Response, next: NextFunction) => {
    if (req.headers['content-type']?.includes('text/plain')) {
      let data = '';
      req.on('data', (chunk: Buffer) => {
        data += chunk.toString();
      });
      req.on('end', () => {
        req.body = data;
        next();
      });
    } else {
      next();
    }
  });

  // Get configuration variables
  const configService =
    app.get<ConfigService<EnvironmentVariables>>(ConfigService);
  const port = configService.get<number>('PORT', 3000);
  const corsEnabled = configService.get<boolean>('CORS_ENABLED', false);
  const corsOrigins = configService.get<string>('CORS_ORIGINS', '*');
  const swaggerEnabled = configService.get<boolean>('SWAGGER_ENABLED', false);
  const swaggerUri = configService.get<string>('SWAGGER_URI', '/api/docs');

  // Apply global validation pipe for DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip properties not in DTOs
      transform: true, // transform payloads to be objects typed according to their DTO classes
      forbidNonWhitelisted: true, // throw errors if properties not in DTOs are present
    }),
  );

  // Setup CORS if enabled
  if (corsEnabled) {
    const origins = corsOrigins === '*' ? '*' : corsOrigins.split(',');

    // Show a warning if wildcard origins are used
    if (corsOrigins === '*') {
      // Using NestJS Logger for the warning message
      logger.warn(`

\x1b[41m\x1b[37m SECURITY WARNING \x1b[0m
\x1b[33m┌────────────────────────────────────────────────────────────────────────┐\x1b[0m
\x1b[33m│ You have configured CORS to allow requests from ANY origin (*)         │\x1b[0m
\x1b[33m│ This is a significant security risk in production environments.        │\x1b[0m
\x1b[33m│ It is strongly recommended to specify explicit allowed origins instead.│\x1b[0m
\x1b[33m└────────────────────────────────────────────────────────────────────────┘\x1b[0m
\x1b[33mLearn more: https://cheatsheetseries.owasp.org/cheatsheets/CORS_Security_Cheat_Sheet.html\x1b[0m
\x1b[33m────────────────────────────────────────────────────────────────────────────\x1b[0m

`);
    }

    app.enableCors({
      origin: origins,
      methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
      credentials: true,
    });
  }

  // Setup Swagger documentation if enabled
  if (swaggerEnabled) {
    const config = new DocumentBuilder()
      .setTitle('Video to Documentation API')
      .setDescription('API for the Video to Documentation project')
      .setVersion('0.0.1')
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
  const logger = new Logger('Bootstrap');
  logger.error('Failed to start application:', err);

  process.exit(1);
});
