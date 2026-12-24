import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaslAbilityFactory } from 'src/casl/casl-ability.factory';
import { EntityLoader } from 'src/casl/entity-loader.service';
import { CommandesModule } from 'src/commandes/commandes.module';
import { EvenementsLivraison } from './entities/evenement-livraison.entity';
import { Livraisons } from './entities/livraison.entity';
import { LivraisonsController } from './livraisons.controller';
import { LivraisonsService } from './livraisons.service';

@Module({
  imports: [TypeOrmModule.forFeature([EvenementsLivraison, Livraisons]), CommandesModule],
  controllers: [LivraisonsController],
  providers: [LivraisonsService, CaslAbilityFactory, EntityLoader],
  exports: [LivraisonsService],
})
export class LivraisonsModule {}
