import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Utilisateurs } from './entities/user.entity';
import { Roles } from 'src/role/entities/roles.entity';
import { CaslAbilityFactory } from 'src/casl/casl-ability.factory';
import { EntityLoader } from 'src/casl/entity-loader.service';

@Module({
  imports: [TypeOrmModule.forFeature([Utilisateurs, Roles])],
  controllers: [UsersController],
  providers: [
    UsersService,
    CaslAbilityFactory,
    EntityLoader
  ],
  exports: [UsersService],
})
export class UsersModule {}
