import { Controller, DefaultValuePipe, Get, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { Session, SessionGuard, SessionUtilisateur } from 'src/utils/utilisateur';
import { GatewayService } from './gateway.service';

@Controller('indicateurs')
@UseGuards(SessionGuard)
export class IndicateursController {
  constructor(private readonly gatewayService: GatewayService) {}

  @Get()
  calculer(@Query('jours', new DefaultValuePipe(30), ParseIntPipe) jours: number, @Session() session: SessionUtilisateur) {
    return this.gatewayService.envoyerPour(session, 'ServiceCommande', 'findAll_indicateur', { jours });
  }
}
