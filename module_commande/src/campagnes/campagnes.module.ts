import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaslAbilityFactory } from 'src/casl/casl-ability.factory';
import { EntityLoader } from 'src/casl/entity-loader.service';
import { Campagnes } from './entities/campagne.entity';
import { CampagnesController } from './campagnes.controller';
import { CampagnesService } from './campagnes.service';

@Module({
  imports: [TypeOrmModule.forFeature([Campagnes])],
  controllers: [CampagnesController],
  providers: [CampagnesService, CaslAbilityFactory, EntityLoader],
})
export class CampagnesModule {}
