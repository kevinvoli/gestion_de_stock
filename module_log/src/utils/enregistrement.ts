import { Logger } from '@nestjs/common';
import axios from 'axios';

const DELAI_NOUVEL_ESSAI = 5000;

/** Adresse d'écoute du service. À changer seulement si les services sont sur plusieurs machines. */
export const hoteService = () => process.env.SERVICE_HOST || '127.0.0.1';

/** Déclare le service auprès de la gateway, en réessayant tant qu'elle n'est pas démarrée. */
export async function enregistrerService(nom: string, port: number): Promise<void> {
  const logger = new Logger('Enregistrement');
  const gateway = process.env.GATEWAY_URL || 'http://127.0.0.1:3003';
  try {
    await axios.post(`${gateway}/discovery/register`, {
      nom,
      host: hoteService(),
      port: String(port),
      protocole: 'tcp',
      cleApi: process.env.SERVICE_API_KEY,
    });
    logger.log(`${nom} enregistré auprès de la gateway`);
  } catch (error) {
    const statut = error.response?.status;
    if (statut === 401) {
      logger.error(`${nom} refusé par la gateway : SERVICE_API_KEY est différente`);
      return;
    }
    logger.warn(`Gateway injoignable (${statut ?? error.code}), nouvel essai dans 5 secondes`);
    setTimeout(() => enregistrerService(nom, port), DELAI_NOUVEL_ESSAI);
  }
}
