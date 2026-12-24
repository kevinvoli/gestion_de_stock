import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { GatewayService } from './gateway.service';

const MINUTE = 60_000;

/** Routes publiques du site client. Le nombre d'appels par adresse IP est limité. */
@Controller('boutique')
@UseGuards(ThrottlerGuard)
export class BoutiqueController {
  constructor(private readonly gatewayService: GatewayService) {}

  @Get('produits')
  produits() {
    return this.gatewayService.envoyerInterne('ServiceCommande', 'interne_boutique_produits', {});
  }

  @Throttle({ default: { limit: 10, ttl: 10 * MINUTE } })
  @Post('commandes')
  commander(@Body() body: any) {
    return this.gatewayService.envoyerInterne('ServiceCommande', 'interne_boutique_commander', body);
  }

  @Get('suivi/:code')
  suivre(@Param('code') code: string) {
    return this.gatewayService.envoyerInterne('ServiceCommande', 'interne_boutique_suivre', { code });
  }
}
