import { BadRequestException, HttpException, Injectable, Logger, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ClientProxyFactory, Transport } from '@nestjs/microservices';
import { firstValueFrom, timeout, TimeoutError } from 'rxjs';
import { ServiceDiscoveryService } from 'src/discovery/discovery.service';
import { JournalServicesService } from 'src/journal_services/journal_services.service';
import { SessionUtilisateur } from 'src/utils/utilisateur';

const DELAI_MAX = 10000;

/**
 * Service de chaque type d'élément qu'une copie suffit à recréer.
 * Absents : utilisateurs (mot de passe non copié) et rôles (utilisateurs à rattacher).
 */
const SERVICE_RESTAURABLE = new Map(Object.entries({
  produit: 'ServiceStock',
  categorie: 'ServiceStock',
  entrepot: 'ServiceStock',
  rayon: 'ServiceStock',
  rangement: 'ServiceStock',
  mouvementsStock: 'ServiceStock',
  client: 'ServiceCommande',
  fournisseur: 'ServiceCommande',
  commande: 'ServiceCommande',
  paiement: 'ServiceCommande',
  livraison: 'ServiceCommande',
  campagne: 'ServiceCommande',
  interaction: 'ServiceCommande',
  notification: 'ServiceNotif',
}));

@Injectable()
export class GatewayService {
  private readonly logger = new Logger(GatewayService.name);

  constructor(
    private readonly journalServices: JournalServicesService,
    private readonly discoveryService: ServiceDiscoveryService,
  ) {}

  /** Envoie une commande au nom d'un utilisateur. Le service vérifie ses permissions. */
  envoyerPour(session: SessionUtilisateur, service: string, commande: string, data: any) {
    const boutique = session.boutique.id;
    return this.envoyer(service, commande, { cleApi: process.env.SERVICE_API_KEY, boutique, user: session, data });
  }

  /** Envoie une commande interne pour une boutique, sans utilisateur. */
  envoyerInterne(boutique: number, service: string, commande: string, data: any) {
    return this.envoyer(service, commande, { cleApi: process.env.SERVICE_API_KEY, boutique, data });
  }

  /** Note dans le journal une modification réussie, sans bloquer la réponse. */
  tracer(session: SessionUtilisateur, action: string, module: string, id?: number) {
    this.envoyerInterne(session.boutique.id, 'logService', 'interne_creer_log', {
      userId: session.user.id,
      typeAction: action,
      module,
      description: `${session.user.name} : ${action} ${module}${id ? ` n° ${id}` : ''}`,
    }).catch((error) => this.logger.warn(`Action non journalisée : ${error.message}`));
  }

  /** Range dans la corbeille une copie de l'élément supprimé. */
  garderCopie(session: SessionUtilisateur, module: string, element: unknown) {
    this.envoyerInterne(session.boutique.id, 'logService', 'interne_creer_corbeille', {
      typeElement: module,
      contenu: JSON.stringify(element),
    }).catch((error) => this.logger.warn(`Copie non gardée dans la corbeille : ${error.message}`));
  }

  /**
   * Recrée un élément supprimé, avec un nouveau numéro. L'utilisateur doit avoir le droit de créer
   * ce type d'élément : la copie passe par la même validation qu'une création normale.
   */
  async restaurer(session: SessionUtilisateur, id: number) {
    const copie = await this.envoyerPour(session, 'logService', 'findOne_corbeille', id);
    const module: string = copie.typeElement;
    const service = SERVICE_RESTAURABLE.get(module);
    if (!service) {
      throw new BadRequestException('Cet élément doit être recréé à la main');
    }
    const contenu = JSON.parse(copie.contenu);
    const resultat = await this.envoyerPour(session, service, `create_${module}`, contenu);
    await this.envoyerInterne(session.boutique.id, 'logService', 'interne_retirer_corbeille', id);
    return { module, resultat };
  }

  async envoyer(nomService: string, commande: string, message: any): Promise<any> {
    const service = await this.discoveryService.getService(nomService);
    if (!service) throw new NotFoundException(`Service ${nomService} non trouvé`);

    const client = ClientProxyFactory.create({
      transport: Transport.TCP,
      options: { host: service.host, port: Number(service.port) },
    });
    const debut = Date.now();
    let statut = 'SUCCESS';
    try {
      return await firstValueFrom(client.send({ cmd: commande }, message).pipe(timeout(DELAI_MAX)));
    } catch (error) {
      statut = 'FAILED';
      throw this.versHttp(error, nomService);
    } finally {
      client.close();
      this.journalServices
        .create({ boutiqueId: message.boutique, serviceSource: null, serviceCible: service.id, statut, tempsReponse: `${Date.now() - debut}` })
        .catch((error) => this.logger.warn(`Appel non journalisé : ${error.message}`));
    }
  }

  private versHttp(error: any, nomService: string): HttpException {
    if (typeof error?.statusCode === 'number') {
      const { statusCode, message, errors } = error;
      return new HttpException({ statusCode, message, errors }, statusCode);
    }
    this.logger.error(`${nomService} : ${error?.message ?? error}`);
    if (error instanceof TimeoutError || error?.code || error?.message === 'Connection closed') {
      return new ServiceUnavailableException(`Le service ${nomService} ne répond pas`);
    }
    return new HttpException('Erreur interne du service', 500);
  }
}
