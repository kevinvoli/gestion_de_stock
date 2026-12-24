import { Module } from '@nestjs/common';
import { CommandesModule } from 'src/commandes/commandes.module';
import { LivraisonsModule } from 'src/livraisons/livraisons.module';
import { BoutiqueController } from './boutique.controller';
import { BoutiqueService } from './boutique.service';

@Module({
  imports: [CommandesModule, LivraisonsModule],
  controllers: [BoutiqueController],
  providers: [BoutiqueService],
})
export class BoutiqueModule {}
