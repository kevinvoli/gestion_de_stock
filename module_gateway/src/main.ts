import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

const PORT = 3003;

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Les navigateurs passent par le serveur Next.js, qui donne leur adresse : elle sert à limiter les demandes
  app.set('trust proxy', 'loopback, uniquelocal');
  // FRONT_URL accepte plusieurs adresses, séparées par des virgules
  const origines = (process.env.FRONT_URL || 'http://localhost:3000').split(',').map((o) => o.trim());
  app.enableCors({ origin: origines, allowedHeaders: ['Content-Type', 'Authorization'] });
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  // Joignable seulement depuis cette machine, sauf réglage contraire (Docker)
  await app.listen(PORT, process.env.HOTE_ECOUTE || '127.0.0.1');
  new Logger('Gateway').log(`Gateway démarrée sur http://localhost:${PORT}`);
}
bootstrap();
