import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { EnvironmentVariables } from './main.env';
import { Server } from 'http';

// Create a simplified test module that doesn't depend on the whole AppModule
describe('CORS Middleware', () => {
  let app: INestApplication | null = null;
  let configServiceMock: ConfigService<EnvironmentVariables>;

  beforeEach(async () => {
    // Mock the config service so we can control CORS settings
    configServiceMock = {
      get: jest
        .fn()
        .mockImplementation((key: string, defaultValue?: unknown) => {
          const config: Record<string, unknown> = {
            PORT: 3000,
            CORS_ENABLED: true, // We enable it for the tests
            CORS_ORIGINS: 'http://example.com,http://localhost:3000',
          };
          return config[key] !== undefined ? config[key] : defaultValue;
        }),
    } as unknown as ConfigService<EnvironmentVariables>;

    // Create a simplified test module that doesn't require all dependencies
    const moduleRef = await Test.createTestingModule({
      controllers: [],
      providers: [
        {
          provide: ConfigService,
          useValue: configServiceMock,
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();

    // Manually apply the CORS middleware like in main.ts
    const corsEnabled = configServiceMock.get<boolean>('CORS_ENABLED', false);
    const corsOrigins = configServiceMock.get<string>('CORS_ORIGINS', '*');

    if (corsEnabled) {
      const origins = corsOrigins === '*' ? '*' : corsOrigins.split(',');
      app.enableCors({
        origin: origins,
        methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
        credentials: true,
      });
    }

    await app.init();
  });

  afterEach(async () => {
    if (app) {
      await app.close();
      app = null;
    }
  });

  it('should add CORS headers for allowed origins', async () => {
    // Test with an allowed origin
    if (!app) throw new Error('App not initialized');

    const server = app.getHttpServer() as Server;
    await request(server)
      .get('/')
      .set('Origin', 'http://example.com')
      .expect((res) => {
        expect(res.headers['access-control-allow-origin']).toBe(
          'http://example.com',
        );
        expect(res.headers['access-control-allow-credentials']).toBe('true');
      });
  });

  it('should handle preflight OPTIONS requests', async () => {
    if (!app) throw new Error('App not initialized');

    const server = app.getHttpServer() as Server;
    await request(server)
      .options('/')
      .set('Origin', 'http://example.com')
      .set('Access-Control-Request-Method', 'GET')
      .expect(204)
      .expect((res) => {
        expect(res.headers['access-control-allow-origin']).toBe(
          'http://example.com',
        );
        expect(res.headers['access-control-allow-credentials']).toBe('true');
        expect(res.headers['access-control-allow-methods']).toBeDefined();
      });
  });

  it('should respect configured origins list', async () => {
    // Test with a non-allowed origin
    if (!app) throw new Error('App not initialized');

    const server = app.getHttpServer() as Server;
    await request(server)
      .get('/')
      .set('Origin', 'http://unauthorized-domain.com')
      .expect((res) => {
        // The origin should not be reflected back
        expect(res.headers['access-control-allow-origin']).not.toBe(
          'http://unauthorized-domain.com',
        );
      });
  });

  it('should respect CORS disabled configuration', async () => {
    // Close existing app
    if (app) {
      await app.close();
      app = null;
    }

    // Update mock to disable CORS
    jest
      .spyOn(configServiceMock, 'get')
      .mockImplementation((key: string, defaultValue?: unknown) => {
        if (key === 'CORS_ENABLED') return false;
        const config: Record<string, unknown> = {
          PORT: 3000,
          CORS_ORIGINS: 'http://example.com',
        };
        return config[key] !== undefined ? config[key] : defaultValue;
      });

    // Create a new app with updated config
    const moduleRef = await Test.createTestingModule({
      controllers: [],
      providers: [
        {
          provide: ConfigService,
          useValue: configServiceMock,
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();

    // Manually apply the CORS middleware like in main.ts
    const corsEnabled = configServiceMock.get<boolean>('CORS_ENABLED', false);
    if (corsEnabled) {
      const corsOrigins = configServiceMock.get<string>('CORS_ORIGINS', '*');
      const origins = corsOrigins === '*' ? '*' : corsOrigins.split(',');
      app.enableCors({
        origin: origins,
        methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
        credentials: true,
      });
    }

    await app.init();

    // Test that no CORS headers are present when CORS is disabled
    if (!app) throw new Error('App not initialized');

    const server = app.getHttpServer() as Server;
    await request(server)
      .get('/')
      .set('Origin', 'http://example.com')
      .expect((res) => {
        expect(res.headers['access-control-allow-origin']).toBeUndefined();
      });
  });

  it('should be disabled by default', async () => {
    // Close existing app
    if (app) {
      await app.close();
      app = null;
    }

    // Update mock to use default values
    jest
      .spyOn(configServiceMock, 'get')
      .mockImplementation((key: string, defaultValue?: unknown) => {
        // No explicit CORS_ENABLED value set, should use default (false)
        const config: Record<string, unknown> = {
          PORT: 3000,
          CORS_ORIGINS: 'http://example.com',
        };
        return config[key] !== undefined ? config[key] : defaultValue;
      });

    // Create a new app with updated config
    const moduleRef = await Test.createTestingModule({
      controllers: [],
      providers: [
        {
          provide: ConfigService,
          useValue: configServiceMock,
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();

    // Manually apply the CORS middleware like in main.ts
    const corsEnabled = configServiceMock.get<boolean>('CORS_ENABLED', false);
    if (corsEnabled) {
      const corsOrigins = configServiceMock.get<string>('CORS_ORIGINS', '*');
      const origins = corsOrigins === '*' ? '*' : corsOrigins.split(',');
      app.enableCors({
        origin: origins,
        methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
        credentials: true,
      });
    }

    await app.init();

    // Test that no CORS headers are present when CORS is disabled by default
    if (!app) throw new Error('App not initialized');

    const server = app.getHttpServer() as Server;
    await request(server)
      .get('/')
      .set('Origin', 'http://example.com')
      .expect((res) => {
        expect(res.headers['access-control-allow-origin']).toBeUndefined();
      });
  });
});
