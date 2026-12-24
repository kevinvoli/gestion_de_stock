import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, createParamDecorator } from '@nestjs/common';
import { GatewayService } from 'src/gateway/gateway.service';

export interface SessionUtilisateur {
  user: { id: number; email: string; name: string; roleId: number | null };
  permission: { module: string; action: string }[];
}

/** Vérifie le jeton auprès du service d'authentification et charge les permissions. */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly gatewayService: GatewayService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requete = context.switchToHttp().getRequest();
    const [type, token] = (requete.headers.authorization ?? '').split(' ');
    if (type !== 'Bearer' || !token) throw new UnauthorizedException('Connexion requise');
    requete.session = await this.gatewayService.envoyer('authService', 'validate_token', { token });
    return true;
  }
}

/** Session de l'utilisateur connecté, posée par SessionGuard. */
export const Session = createParamDecorator(
  (_: unknown, context: ExecutionContext): SessionUtilisateur =>
    context.switchToHttp().getRequest().session,
);
