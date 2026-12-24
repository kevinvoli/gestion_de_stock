import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as os from 'os'
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import axios from 'axios';
import { ValidationPipe } from '@nestjs/common';

function getLocalIPAddress(): string {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address; // Retourne la première adresse IPv4 non interne
      }
    }
  }
  return '127.0.0.1'; // Adresse de repli si aucune adresse n'est trouvée
}



async function bootstrap() {
  const host = getLocalIPAddress()
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.TCP,
    options: {
      host: host,
      port: 3017, // Port for NestJS service
    },
  });



  const serviceName = 'configService';
  const port = '3017';
  
  try {
    await axios.post('http://localhost:3003/discovery/register', {
     nom: serviceName,
     host: host,
     port: port,
     protocole: 'tcp',
     cleApi:"sdfdfty,nfbdsqdfghtyj"
   })

   
   console.log(`${serviceName} registered with Gateway`);
  } catch (error) {
    console.error('Error registering with Gateway:', error.message);
  }

  const appHttp = await NestFactory.create(AppModule);
  const corsOption = {
    origin: true,
    credentials: true,
    methods: 'GET,POST, *',
    allowedHeaders:'Content-Type, Authorization'
  };
  
  appHttp.enableCors(corsOption);
  // appHttp.useGlobalInterceptors(new TransformationInterceptor())

  appHttp.useGlobalPipes( new ValidationPipe({
    transform: true, // Cela transforme les objets bruts en instances de DTO
    whitelist: true, // Cela supprime les propriétés non définies dans le DTO
    forbidNonWhitelisted: true,

  }));
  // app.useGlobalFilters(new RpcExceptionFilter());
  await appHttp.listen(3018);

   app.listen();
}
bootstrap();
