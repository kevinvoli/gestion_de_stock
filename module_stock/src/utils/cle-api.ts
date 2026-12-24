import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, timingSafeEqual } from 'crypto';

/** Vérifie la clé partagée entre la gateway et les services (variable SERVICE_API_KEY). */
export function cleApiValide(cle: unknown): boolean {
  const attendue = process.env.SERVICE_API_KEY;
  if (!attendue || typeof cle !== 'string') return false;
  const hash = (valeur: string) => createHash('sha256').update(valeur).digest();
  return timingSafeEqual(hash(cle), hash(attendue));
}

/** Protège les messages internes, échangés entre services sans utilisateur. */
@Injectable()
export class CleApiGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const message = context.switchToRpc().getData();
    if (!cleApiValide(message?.cleApi)) {
      throw new UnauthorizedException('Clé de service invalide');
    }
    context.getArgs()[0] = message.data;
    return true;
  }
}
