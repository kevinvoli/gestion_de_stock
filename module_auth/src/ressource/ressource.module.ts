import { Module } from '@nestjs/common';
import { RessourceService } from './ressource.service';
import { RessourceController } from './ressource.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Permissions } from 'src/permission/entities/permission.entity';
import { CaslAbilityFactory } from 'src/casl/casl-ability.factory';
import { EntityLoader } from 'src/casl/entity-loader.service';
import { Ressources } from './entities/ressource.entity';

@Module({
  imports:[    
      TypeOrmModule.forFeature([Ressources,Permissions]),
    ],
  controllers: [RessourceController],
  providers: [
    RessourceService,
    CaslAbilityFactory,
    EntityLoader
  ],
  exports: [RessourceService],
})
export class RessourceModule {}
