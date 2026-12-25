import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeparationBoutiques } from './boutiques';
import { optionsBase } from './options';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ...optionsBase((cle) => configService.get(cle)),
        autoLoadEntities: true,
        migrationsRun: true,
        subscribers: [SeparationBoutiques],
      }),
    }),
  ],
})
export class DatabaseModule {}
