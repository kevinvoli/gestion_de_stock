import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { CaslModule } from './casl/casl.module';
import { RoleModule } from './role/role.module';
import { PermissionModule } from './permission/permission.module';
import { UsersModule } from './users/users.module';
import { RessourceModule } from './ressource/ressource.module';
import { RolePermissionModule } from './role-permission/role-permission.module';
import { RpcErreurFilter } from './utils/rpc-exception.filter';
import { configSchema } from './config.schema';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: configSchema.concat(
        Joi.object({
          SECRET: Joi.string().min(16).required(),
          // Durée de validité d'une connexion, en secondes (8 heures par défaut)
          JWT_ACCESS_TOKEN_EXPIRATION_TIME: Joi.number().integer().positive().default(28800),
        }),
      ),
    }),
    AuthModule,
    DatabaseModule,
    CaslModule,
    RoleModule,
    RessourceModule,
    PermissionModule,
    UsersModule,
    RolePermissionModule,
  ],
  providers: [{ provide: APP_FILTER, useClass: RpcErreurFilter }],
})
export class AppModule {}
