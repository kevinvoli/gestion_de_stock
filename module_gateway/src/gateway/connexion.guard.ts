import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

/** Limite les essais de mot de passe par compte : toutes les connexions arrivent du serveur Next.js, donc de la même adresse IP. */
@Injectable()
export class ConnexionGuard extends ThrottlerGuard {
  protected async getTracker({ body }: Record<string, any>) {
    return String(body?.email ?? '').toLowerCase().replace(/[\s().-]/g, '').slice(0, 100);
  }
}
