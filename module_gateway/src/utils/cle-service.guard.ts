import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, timingSafeEqual } from 'crypto';

/** Vérifie la clé partagée entre la gateway et les services (variable SERVICE_API_KEY). */
export function cleApiValide(cle: unknown): boolean {
  const attendue = process.env.SERVICE_API_KEY;
  if (!attendue || typeof cle !== 'string') return false;
  const hash = (valeur: string) => createHash('sha256').update(valeur).digest();
  return timingSafeEqual(hash(cle), hash(attendue));
}

/** Réserve une route aux services : clé dans l'en-tête x-service-key ou dans le champ cleApi. */
@Injectable()
export class CleServiceGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const requete = context.switchToHttp().getRequest();
    if (!cleApiValide(requete.headers['x-service-key'] ?? requete.body?.cleApi)) {
      throw new UnauthorizedException('Clé de service invalide');
    }
    return true;
  }
}
