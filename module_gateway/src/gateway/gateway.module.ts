import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { BoutiquesController } from 'src/boutiques/boutiques.controller';
import { InvitationsController } from 'src/boutiques/invitations.controller';
import { RegistreModule } from 'src/boutiques/registre.module';
import { DiscoveryModule } from 'src/discovery/discovery.module';
import { JournalServicesModule } from 'src/journal_services/journal_services.module';
import { JournalServicesController } from 'src/journal_services/journal_services.controller';
import { PhotosController } from 'src/photos/photos.controller';
import { SessionGuard } from 'src/utils/utilisateur';
import { BoutiqueController } from './boutique.controller';
import { GatewayController } from './gateway.controller';
import { GatewayService } from './gateway.service';
import { IndicateursController } from './indicateurs.controller';
import { InterneController } from './interne.controller';

@Module({
  imports: [
    DiscoveryModule,
    RegistreModule,
    JournalServicesModule,
    // Limite par défaut des routes qui utilisent ThrottlerGuard
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 120 }],
      errorMessage: 'Trop de demandes. Réessayez dans quelques minutes.',
    }),
  ],
  controllers: [
    BoutiqueController,
    BoutiquesController,
    GatewayController,
    IndicateursController,
    InterneController,
    InvitationsController,
    JournalServicesController,
    PhotosController,
  ],
  providers: [GatewayService, SessionGuard],
})
export class GatewayModule {}
