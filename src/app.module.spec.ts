import { AppModule } from './app.module';
import { DemoModule } from './demo/demo.module';

describe('AppModule', () => {
  it('should be defined', () => {
    expect(AppModule).toBeDefined();
  });

  describe('Module structure', () => {
    it('should have the correct imports', () => {
      const metadata = Reflect.getMetadata('imports', AppModule) as any[];

      expect(metadata).toBeDefined();
      expect(Array.isArray(metadata)).toBe(true);

      // The first import should be a dynamic module (ConfigModule.forRoot())
      expect(metadata.includes(DemoModule)).toBe(true);
    });
  });
});
