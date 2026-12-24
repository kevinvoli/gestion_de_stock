import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaslAbilityFactory } from 'src/casl/casl-ability.factory';
import { EntityLoader } from 'src/casl/entity-loader.service';
import { Commandes } from './entities/commande.entity';
import { DetailsCommandes } from './entities/detail-commande.entity';
import { CommandesController } from './commandes.controller';
import { DetailsCommandesController } from './details-commandes.controller';
import { CommandesService } from './commandes.service';

@Module({
  imports: [TypeOrmModule.forFeature([Commandes, DetailsCommandes])],
  controllers: [CommandesController, DetailsCommandesController],
  exports: [CommandesService],
  providers: [CommandesService, CaslAbilityFactory, EntityLoader],
})
export class CommandesModule {}
