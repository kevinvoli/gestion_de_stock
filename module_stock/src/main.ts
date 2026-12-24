import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { enregistrerService, hoteService } from './utils/enregistrement';

const NOM = 'ServiceStock';
const PORT = 3001;

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.TCP,
    options: { host: hoteService(), port: PORT },
  });
  await app.listen();
  await enregistrerService(NOM, PORT);
}
bootstrap();
