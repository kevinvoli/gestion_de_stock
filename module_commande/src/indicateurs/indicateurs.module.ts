import { Module } from '@nestjs/common';
import { CaslAbilityFactory } from 'src/casl/casl-ability.factory';
import { EntityLoader } from 'src/casl/entity-loader.service';
import { IndicateursController } from './indicateurs.controller';
import { IndicateursService } from './indicateurs.service';

@Module({
  controllers: [IndicateursController],
  providers: [IndicateursService, CaslAbilityFactory, EntityLoader],
})
export class IndicateursModule {}
