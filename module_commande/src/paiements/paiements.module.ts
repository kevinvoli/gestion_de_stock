import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaslAbilityFactory } from 'src/casl/casl-ability.factory';
import { EntityLoader } from 'src/casl/entity-loader.service';
import { CommandesModule } from 'src/commandes/commandes.module';
import { Paiements } from './entities/paiement.entity';
import { PaiementsController } from './paiements.controller';
import { PaiementsService } from './paiements.service';

@Module({
  imports: [TypeOrmModule.forFeature([Paiements]), CommandesModule],
  controllers: [PaiementsController],
  providers: [PaiementsService, CaslAbilityFactory, EntityLoader],
})
export class PaiementsModule {}
