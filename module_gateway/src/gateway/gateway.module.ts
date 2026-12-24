import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { DiscoveryModule } from 'src/discovery/discovery.module';
import { JournalServicesModule } from 'src/journal_services/journal_services.module';
import { JournalServicesController } from 'src/journal_services/journal_services.controller';
import { SessionGuard } from 'src/utils/utilisateur';
import { BoutiqueController } from './boutique.controller';
import { GatewayController } from './gateway.controller';
import { GatewayService } from './gateway.service';
import { IndicateursController } from './indicateurs.controller';
import { InterneController } from './interne.controller';

@Module({
  imports: [
    DiscoveryModule,
    JournalServicesModule,
    // Limite par défaut des routes qui utilisent ThrottlerGuard
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 120 }],
      errorMessage: 'Trop de demandes. Réessayez dans quelques minutes.',
    }),
  ],
  controllers: [BoutiqueController, GatewayController, IndicateursController, InterneController, JournalServicesController],
  providers: [GatewayService, SessionGuard],
})
export class GatewayModule {}
