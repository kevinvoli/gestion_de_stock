import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, createParamDecorator } from '@nestjs/common';
import { RegistreService } from 'src/boutiques/registre.service';
import { GatewayService } from 'src/gateway/gateway.service';

export interface SessionUtilisateur {
  /** Boutique du compte : toutes ses demandes portent sur celle-ci */
  boutique: { id: number; slug: string; nom: string };
  user: { id: number; email: string; name: string; roleId: number | null };
  permission: { module: string; action: string }[];
}

export const aLeDroit = ({ permission }: SessionUtilisateur, module: string, action: string) =>
  permission.some((p) => p.module.toLowerCase() === module && p.action === action);

/** Vérifie le jeton auprès du service d'authentification et charge la boutique et les permissions. */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly gatewayService: GatewayService,
    private readonly registre: RegistreService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requete = context.switchToHttp().getRequest();
    const [type, token] = (requete.headers.authorization ?? '').split(' ');
    if (type !== 'Bearer' || !token) throw new UnauthorizedException('Connexion requise');
    const session = await this.gatewayService.envoyer('authService', 'validate_token', { token });
    const { id, slug, nom } = await this.registre.verifierActive(session.boutique);
    requete.session = { ...session, boutique: { id, slug, nom } };
    return true;
  }
}

/** Session de l'utilisateur connecté, posée par SessionGuard. */
export const Session = createParamDecorator(
  (_: unknown, context: ExecutionContext): SessionUtilisateur =>
    context.switchToHttp().getRequest().session,
);
