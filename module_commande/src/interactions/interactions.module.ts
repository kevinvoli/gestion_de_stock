import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaslAbilityFactory } from 'src/casl/casl-ability.factory';
import { EntityLoader } from 'src/casl/entity-loader.service';
import { Interactions } from './entities/interaction.entity';
import { InteractionsController } from './interactions.controller';
import { InteractionsService } from './interactions.service';

@Module({
  imports: [TypeOrmModule.forFeature([Interactions])],
  controllers: [InteractionsController],
  providers: [InteractionsService, CaslAbilityFactory, EntityLoader],
})
export class InteractionsModule {}
