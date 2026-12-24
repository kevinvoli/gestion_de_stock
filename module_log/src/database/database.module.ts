import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('MYSQL_HOST'),
        port: configService.get('MYSQL_PORT'),
        username: configService.get('MYSQL_USER'),
        password: configService.get('MYSQL_PASSWORD'),
        database: configService.get('MYSQL_DATABASE'),
        connectTimeout: 10000,
        autoLoadEntities: true,
        // Mettre DB_SYNC=false en production pour que TypeORM ne modifie pas les tables.
        synchronize: configService.get('DB_SYNC') !== 'false',
      }),
    }),
  ],
})
export class DatabaseModule {}
