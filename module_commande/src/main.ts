import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { enregistrerService, hoteService } from './utils/enregistrement';
import { ServeurParBoutique } from './utils/serveur';

const NOM = 'ServiceCommande';
const PORT = 3005;

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    strategy: new ServeurParBoutique({ host: hoteService(), port: PORT }),
  });
  await app.listen();
  await enregistrerService(NOM, PORT);
}
bootstrap();
