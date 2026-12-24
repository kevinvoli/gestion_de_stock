import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

const PORT = 3003;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // FRONT_URL accepte plusieurs adresses, séparées par des virgules
  const origines = (process.env.FRONT_URL || 'http://localhost:3000').split(',').map((o) => o.trim());
  app.enableCors({ origin: origines, allowedHeaders: ['Content-Type', 'Authorization'] });
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  await app.listen(PORT);
  new Logger('Gateway').log(`Gateway démarrée sur http://localhost:${PORT}`);
}
bootstrap();
