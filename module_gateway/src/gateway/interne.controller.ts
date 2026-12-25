import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { CleServiceGuard } from 'src/utils/cle-service.guard';
import { AppelInterneDto } from './dto/cible.dto';
import { GatewayService } from './gateway.service';

/** Permet à un service d'en appeler un autre sans connaître son adresse. */
@Controller('interne')
@UseGuards(CleServiceGuard)
export class InterneController {
  constructor(private readonly gatewayService: GatewayService) {}

  @Post('appel')
  @HttpCode(200)
  appeler(@Body() { boutique, service, commande, data }: AppelInterneDto) {
    return this.gatewayService.envoyerInterne(boutique, service, commande, data);
  }
}
