import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { RegistreService } from 'src/boutiques/registre.service';
import { GatewayService } from './gateway.service';

const MINUTE = 60_000;

/** Routes publiques du site client de chaque boutique. Le nombre d'appels par adresse IP est limité. */
@Controller('boutique')
@UseGuards(ThrottlerGuard)
export class BoutiqueController {
  constructor(
    private readonly gatewayService: GatewayService,
    private readonly registre: RegistreService,
  ) {}

  /** Adresse de la boutique principale */
  @Get()
  async principale() {
    const { slug } = await this.registre.ouverte();
    return { slug };
  }

  /** Nom, couleur, textes et contacts choisis par la boutique */
  @Get(':slug')
  async reglages(@Param('slug') slug: string) {
    const { id, nom } = await this.registre.ouverte(slug);
    const { id: _, updatedAt, ...reglages } = await this.gatewayService.envoyerInterne(id, 'ServiceCommande', 'interne_lire_reglages', {});
    return { principale: id === 1, nomParDefaut: nom, ...reglages, slug };
  }

  @Get(':slug/produits')
  async produits(@Param('slug') slug: string) {
    const { id } = await this.registre.ouverte(slug);
    return this.gatewayService.envoyerInterne(id, 'ServiceCommande', 'interne_boutique_produits', {});
  }

  @Throttle({ default: { limit: 10, ttl: 10 * MINUTE } })
  @Post(':slug/commandes')
  async commander(@Param('slug') slug: string, @Body() body: any) {
    const { id } = await this.registre.ouverte(slug);
    return this.gatewayService.envoyerInterne(id, 'ServiceCommande', 'interne_boutique_commander', body);
  }

  @Get(':slug/suivi/:code')
  async suivre(@Param('slug') slug: string, @Param('code') code: string) {
    const { id } = await this.registre.ouverte(slug);
    return this.gatewayService.envoyerInterne(id, 'ServiceCommande', 'interne_boutique_suivre', { code });
  }
}
