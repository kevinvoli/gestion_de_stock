import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaslAbilityFactory } from 'src/casl/casl-ability.factory';
import { EntityLoader } from 'src/casl/entity-loader.service';
import { Fournisseurs } from './entities/fournisseur.entity';
import { FournisseursController } from './fournisseurs.controller';
import { FournisseursService } from './fournisseurs.service';

@Module({
  imports: [TypeOrmModule.forFeature([Fournisseurs])],
  controllers: [FournisseursController],
  providers: [FournisseursService, CaslAbilityFactory, EntityLoader],
})
export class FournisseursModule {}
