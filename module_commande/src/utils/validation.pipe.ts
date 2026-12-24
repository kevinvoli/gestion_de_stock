import { ValidationPipe } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';

/** Valide les messages reçus et retire les champs non déclarés dans le DTO. */
export const validationRpc = () =>
  new ValidationPipe({
    transform: true,
    whitelist: true,
    exceptionFactory: (errors) => new RpcException(errors),
  });
