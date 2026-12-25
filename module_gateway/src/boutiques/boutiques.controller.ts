import {
  BadRequestException, Body, CanActivate, Controller, Delete, ExecutionContext, ForbiddenException, Get, HttpCode, Injectable, Param,
  ParseIntPipe, Patch, Post, UseGuards,
} from '@nestjs/common';
import { BOUTIQUE_PRINCIPALE } from 'src/database/boutiques';
import { GatewayService } from 'src/gateway/gateway.service';
import { aLeDroit, Session, SessionGuard, SessionUtilisateur } from 'src/utils/utilisateur';
import { AccesBoutiqueDto, CreateBoutiqueDto, UpdateBoutiqueDto } from './dto/boutique.dto';
import { StatutBoutique } from './entities/boutique.entity';
import { RegistreService } from './registre.service';

const ACTIONS = { GET: 'read', POST: 'create', PATCH: 'update', DELETE: 'delete' };

/** Seule la boutique principale gère les autres, même si l'une d'elles se donne le droit « boutiques ». */
@Injectable()
class BoutiquePrincipaleGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { session, method } = context.switchToHttp().getRequest();
    if (session.boutique.id !== BOUTIQUE_PRINCIPALE || !aLeDroit(session, 'boutiques', ACTIONS[method])) {
      throw new ForbiddenException("Vous n'avez pas la permission d'effectuer cette action");
    }
    return true;
  }
}

@Controller('boutiques')
@UseGuards(SessionGuard, BoutiquePrincipaleGuard)
export class BoutiquesController {
  constructor(
    private readonly registre: RegistreService,
    private readonly gatewayService: GatewayService,
  ) {}

  @Get()
  findAll() {
    return this.registre.findAll();
  }

  /** Enregistre la boutique et renvoie le code à donner à la personne. Rien n'est créé avant sa validation. */
  @Post()
  async create(@Body() dto: CreateBoutiqueDto, @Session() session: SessionUtilisateur) {
    const invitation = await this.registre.inscrire(dto);
    this.gatewayService.tracer(session, 'invitation', 'boutiques', invitation.id);
    return invitation;
  }

  @Post(':id/invitation')
  @HttpCode(200)
  async inviter(@Param('id', ParseIntPipe) id: number, @Session() session: SessionUtilisateur) {
    const invitation = await this.registre.inviter(id);
    this.gatewayService.tracer(session, 'invitation', 'boutiques', id);
    return invitation;
  }

  @Delete(':id')
  async annuler(@Param('id', ParseIntPipe) id: number, @Session() session: SessionUtilisateur) {
    await this.registre.annuler(id);
    this.gatewayService.tracer(session, 'annulation', 'boutiques', id);
    return { id, supprime: true };
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBoutiqueDto, @Session() session: SessionUtilisateur) {
    const boutique = await this.registre.update(id, dto);
    this.gatewayService.tracer(session, 'modification', 'boutiques', id);
    return boutique;
  }

  /** Donne un nouveau mot de passe à la personne qui a perdu le sien. */
  @Post(':id/acces')
  @HttpCode(200)
  async redonnerAcces(
    @Param('id', ParseIntPipe) id: number,
    @Body() { password }: AccesBoutiqueDto,
    @Session() session: SessionUtilisateur,
  ) {
    const { statut, telephone } = await this.registre.findOne(id);
    if (id === BOUTIQUE_PRINCIPALE || ![StatutBoutique.Active, StatutBoutique.Suspendue].includes(statut)) {
      throw new BadRequestException("Cette boutique n'a pas d'accès à redonner");
    }
    const compte = { email: telephone, password };
    const { name } = await this.gatewayService.envoyerInterne(id, 'authService', 'interne_redonner_acces', compte);
    this.gatewayService.tracer(session, 'nouvel accès', 'boutiques', id);
    return { name };
  }
}
