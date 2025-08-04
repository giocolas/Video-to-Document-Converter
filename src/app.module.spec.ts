import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './app.module';
import { HealthModule } from './health/health.module';
import { DemoModule } from './demo/demo.module';

describe('AppModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
  });

  afterEach(async () => {
    await module.close();
  });

  it('should be defined', () => {
    expect(module).toBeDefined();
  });

  describe('Module structure', () => {
    it('should have all required modules imported', () => {
      expect(module.select(HealthModule)).toBeDefined();
      expect(module.select(DemoModule)).toBeDefined();
    });
  });
});
