import { Body, Controller, HttpCode, Logger, Post, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { BOUTIQUE_PRINCIPALE } from 'src/database/boutiques';
import { GatewayService } from 'src/gateway/gateway.service';
import { DemandeBoutiqueDto, InvitationDto, ValidationInvitationDto } from './dto/boutique.dto';
import { RegistreService } from './registre.service';

/**
 * Routes publiques. Tout le monde peut demander une boutique, mais seule une personne acceptée par
 * le super administrateur a un numéro et un code valables.
 */
@Controller('invitations')
@UseGuards(ThrottlerGuard)
@Throttle({ default: { limit: 20, ttl: 600_000 } })
export class InvitationsController {
  private readonly logger = new Logger(InvitationsController.name);

  constructor(
    private readonly registre: RegistreService,
    private readonly gatewayService: GatewayService,
  ) {}

  @Throttle({ default: { limit: 5, ttl: 3_600_000 } })
  @Post('demander')
  @HttpCode(200)
  async demander(@Body() dto: DemandeBoutiqueDto) {
    await this.registre.demander(dto);
    this.gatewayService
      .envoyerInterne(BOUTIQUE_PRINCIPALE, 'ServiceNotif', 'interne_creer_notification', {
        typeNotification: 'demande_boutique',
        message: `Demande de boutique : « ${dto.nom} », par ${dto.responsable}. À accepter ou refuser dans l'écran Boutiques.`,
      })
      .catch((error) => this.logger.warn(`Alerte de demande non envoyée : ${error.message}`));
    return { recue: true };
  }

  /** Montre à la personne les informations déjà enregistrées. */
  @Post('lire')
  @HttpCode(200)
  async lire(@Body() dto: InvitationDto) {
    const { nom, slug, adresse, responsable, telephone } = await this.registre.lireInvitation(dto);
    return { nom, slug, adresse, responsable, telephone };
  }

  /** Crée la boutique avec les informations validées. La personne se connecte ensuite avec son numéro. */
  @Post('valider')
  async valider(@Body() dto: ValidationInvitationDto) {
    const { id, telephone } = await this.registre.lireInvitation(dto);
    const { nom, adresse, responsable, password } = dto;
    await this.registre.commencer(id);
    try {
      const compte = { name: responsable, email: telephone, password };
      await this.gatewayService.envoyerInterne(id, 'authService', 'interne_preparer_boutique', compte);
      const reglages = { nom, adresse, whatsapp: telephone };
      await this.gatewayService.envoyerInterne(id, 'ServiceCommande', 'interne_ecrire_reglages', reglages);
      const { slug } = await this.registre.ouvrir(id, { nom, adresse, responsable });
      return { slug, identifiant: telephone };
    } catch (error) {
      this.logger.error(`Boutique ${id} non créée : ${error.message}`);
      await this.registre.reprendrePlusTard(id);
      throw error;
    }
  }
}
