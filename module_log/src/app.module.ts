import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { LogModule } from './log/log.module';
import { CorbeilleModule } from './corbeille/corbeille.module';
import { DatabaseModule } from './database/database.module';
import { CaslModule } from './casl/casl.module';
import { RpcErreurFilter } from './utils/rpc-exception.filter';
import { configSchema } from './config.schema';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: configSchema }),
    LogModule,
    CorbeilleModule,
    CaslModule,
    DatabaseModule,
  ],
  providers: [{ provide: APP_FILTER, useClass: RpcErreurFilter }],
})
export class AppModule {}
