import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { NotificationsModule } from './notifications/notifications.module';
import { DatabaseModule } from './database/database.module';
import { RpcErreurFilter } from './utils/rpc-exception.filter';
import { configSchema } from './config.schema';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: configSchema }),
    DatabaseModule,
    NotificationsModule,
  ],
  providers: [{ provide: APP_FILTER, useClass: RpcErreurFilter }],
})
export class AppModule {}
