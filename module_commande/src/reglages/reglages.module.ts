import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaslAbilityFactory } from 'src/casl/casl-ability.factory';
import { EntityLoader } from 'src/casl/entity-loader.service';
import { Reglages } from './entities/reglages.entity';
import { ReglagesController } from './reglages.controller';
import { ReglagesService } from './reglages.service';

@Module({
  imports: [TypeOrmModule.forFeature([Reglages])],
  controllers: [ReglagesController],
  providers: [ReglagesService, CaslAbilityFactory, EntityLoader],
})
export class ReglagesModule {}
