import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { RegistreService } from 'src/boutiques/registre.service';
import { Session, SessionGuard, SessionUtilisateur } from 'src/utils/utilisateur';
import { ConnexionGuard } from './connexion.guard';
import { CibleDto, ListeCibleDto } from './dto/cible.dto';
import { GatewayService } from './gateway.service';

@Controller('gateway')
export class GatewayController {
  constructor(
    private readonly gatewayService: GatewayService,
    private readonly registre: RegistreService,
  ) {}

  // Routes publiques

  @UseGuards(ConnexionGuard)
  @Throttle({ default: { limit: 15, ttl: 600_000 } })
  @Post('login')
  @HttpCode(200)
  async login(@Body() data: any) {
    const reponse = await this.gatewayService.envoyer('authService', 'login_auth', { cleApi: process.env.SERVICE_API_KEY, data });
    const { id, slug, nom } = await this.registre.verifierActive(reponse.boutique);
    return { ...reponse, boutique: { id, slug, nom } };
  }

  // Routes réservées aux utilisateurs connectés

  @UseGuards(SessionGuard)
  @Get()
  findAll(@Query() { avant, ...cible }: ListeCibleDto, @Session() session: SessionUtilisateur) {
    return this.gatewayService.envoyerPour(session, cible.service, `findAll_${cible.module}`, { avant });
  }

  @UseGuards(SessionGuard)
  @Get(':id')
  findOne(
    @Query() cible: CibleDto,
    @Param('id', ParseIntPipe) id: number,
    @Session() session: SessionUtilisateur,
  ) {
    return this.gatewayService.envoyerPour(session, cible.service, `findOne_${cible.module}`, id);
  }

  @UseGuards(SessionGuard)
  @Post('create')
  async create(@Query() cible: CibleDto, @Body() body: any, @Session() session: SessionUtilisateur) {
    const resultat = await this.gatewayService.envoyerPour(
      session, cible.service, `create_${cible.module}`, body,
    );
    this.gatewayService.tracer(session, 'création', cible.module, resultat?.id);
    return resultat;
  }

  @UseGuards(SessionGuard)
  @Post('corbeille/:id/restaurer')
  async restaurer(@Param('id', ParseIntPipe) id: number, @Session() session: SessionUtilisateur) {
    const { module, resultat } = await this.gatewayService.restaurer(session, id);
    this.gatewayService.tracer(session, 'restauration', module, resultat?.id);
    return resultat;
  }

  @UseGuards(SessionGuard)
  @Patch(':id')
  async update(
    @Query() cible: CibleDto,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: any,
    @Session() session: SessionUtilisateur,
  ) {
    // L'identifiant de l'adresse fait foi, quel que soit le contenu envoyé
    const resultat = await this.gatewayService.envoyerPour(
      session, cible.service, `update_${cible.module}`, { ...body, id },
    );
    this.gatewayService.tracer(session, 'modification', cible.module, id);
    return resultat;
  }

  @UseGuards(SessionGuard)
  @Delete([':id', 'delete/:id'])
  async remove(
    @Query() cible: CibleDto,
    @Param('id', ParseIntPipe) id: number,
    @Session() session: SessionUtilisateur,
  ) {
    const element = await this.gatewayService.envoyerPour(session, cible.service, `findOne_${cible.module}`, id);
    await this.gatewayService.envoyerPour(session, cible.service, `remove_${cible.module}`, id);
    if (cible.module !== 'corbeille') this.gatewayService.garderCopie(session, cible.module, element);
    this.gatewayService.tracer(session, 'suppression', cible.module, id);
    return { id, supprime: true };
  }
}
