import { Module } from '@nestjs/common';
import { DiscoveryModule } from 'src/discovery/discovery.module';
import { JournalServicesModule } from 'src/journal_services/journal_services.module';
import { JournalServicesController } from 'src/journal_services/journal_services.controller';
import { SessionGuard } from 'src/utils/utilisateur';
import { GatewayController } from './gateway.controller';
import { GatewayService } from './gateway.service';
import { InterneController } from './interne.controller';

@Module({
  imports: [DiscoveryModule, JournalServicesModule],
  controllers: [GatewayController, InterneController, JournalServicesController],
  providers: [GatewayService, SessionGuard],
})
export class GatewayModule {}
