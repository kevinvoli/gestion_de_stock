import { ServerTCP } from '@nestjs/microservices';
import { dansBoutique } from 'src/database/boutiques';
import { cleApiValide } from './cle-api';

/**
 * Serveur TCP des services. Tout le traitement d'un message se fait pour la boutique
 * que la gateway indique après avoir vérifié la connexion.
 */
export class ServeurParBoutique extends ServerTCP {
  async handleMessage(socket: any, message: any) {
    const { boutique, cleApi } = message?.data ?? {};
    // Sans boutique ou sans clé valable, le message n'a accès à aucune donnée
    if (!Number.isInteger(boutique) || !cleApiValide(cleApi)) return super.handleMessage(socket, message);
    return dansBoutique(boutique, () => super.handleMessage(socket, message));
  }
}
