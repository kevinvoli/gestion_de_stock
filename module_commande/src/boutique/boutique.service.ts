import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager } from 'typeorm';
import { Campagnes } from 'src/campagnes/entities/campagne.entity';
import { Clients } from 'src/clients/entities/client.entity';
import { dansMaBoutique } from 'src/database/boutiques';
import { Canal } from 'src/commandes/canal';
import { CommandesService } from 'src/commandes/commandes.service';
import { Commandes, TypeCommande } from 'src/commandes/entities/commande.entity';
import { montants } from 'src/commandes/montants';
import { lireProduits } from 'src/commandes/produits';
import { LivraisonsService } from 'src/livraisons/livraisons.service';
import { appelerService } from 'src/utils/appel-service';
import { CommandeBoutiqueDto } from './dto/commande-boutique.dto';

const JOURS_MEILLEURES_VENTES = 90;
const NOMBRE_MEILLEURES_VENTES = 12;

/** Ce que les clients peuvent voir et faire sans compte. */
@Injectable()
export class BoutiqueService {
  private readonly logger = new Logger(BoutiqueService.name);

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly commandesService: CommandesService,
    private readonly livraisonsService: LivraisonsService,
  ) {}

  /** Produits en vente qui ont un prix. Le stock exact et le prix d'achat restent privés. */
  async produits() {
    const [produits, meilleuresVentes] = await Promise.all([lireProduits(), this.meilleuresVentes()]);
    return [...produits.values()]
      .filter((p) => p.enVente && p.prixVente !== null)
      .map(({ id, nom, description, categorie, prixVente, ancienPrix, imageUrl, stockActuel }) => ({
        id,
        nom,
        description,
        categorie: categorie?.nom ?? null,
        prix: prixVente,
        ancienPrix: ancienPrix !== null && ancienPrix > prixVente ? ancienPrix : null,
        /** 1 pour le plus vendu ; les quantités vendues restent privées */
        rangVente: meilleuresVentes.get(id) ?? null,
        imageUrl,
        disponible: stockActuel > 0,
      }));
  }

  /** Rang des produits les plus vendus ces derniers mois, par identifiant */
  private async meilleuresVentes() {
    const lignes: { id: number }[] = await this.dataSource.query(
      `SELECT d.produit_id AS id FROM commandes c JOIN details_commandes d ON d.commande_id = c.id
       WHERE ${dansMaBoutique('c')} AND c.type_commande = 'vente' AND c.statut = 'validée' AND c.date >= NOW() - INTERVAL ? DAY
       GROUP BY d.produit_id ORDER BY SUM(d.quantite) DESC, d.produit_id LIMIT ${NOMBRE_MEILLEURES_VENTES}`,
      [JOURS_MEILLEURES_VENTES],
    );
    return new Map(lignes.map(({ id }, i) => [id, i + 1]));
  }

  /** La commande arrive « en attente » : le magasin la confirme avant que le stock ne bouge. */
  async commander(dto: CommandeBoutiqueDto) {
    const quantites = new Map<number, number>();
    for (const { produitId, quantite } of dto.lignes) {
      quantites.set(produitId, (quantites.get(produitId) ?? 0) + quantite);
    }
    const produits = await lireProduits([...quantites.keys()]);
    const details = [...quantites].map(([produitId, quantite]) => {
      const produit = produits.get(produitId);
      if (!produit?.enVente || produit.prixVente === null) {
        throw new BadRequestException("Un produit de votre panier n'est plus en vente");
      }
      if (produit.stockActuel < quantite) {
        throw new ConflictException(`Il n'y a plus assez de « ${produit.nom} » en stock`);
      }
      return { produitId, quantite, prixUnitaire: produit.prixVente };
    });

    const commande = await this.dataSource.transaction(async (manager) => {
      const client = await this.trouverClient(manager, dto);
      const campagne = dto.campagneId ? await manager.findOneBy(Campagnes, { id: dto.campagneId }) : null;
      const autreNom = client.nom === dto.nom ? null : `Nom donné : ${dto.nom}`;
      const commande = await this.commandesService.enregistrer(manager, {
        typeCommande: TypeCommande.Vente,
        clientId: client.id,
        canal: Canal.Site,
        campagneId: campagne?.id ?? null,
        note: [autreNom, dto.note].filter(Boolean).join('\n') || null,
        details,
      });
      await this.livraisonsService.enregistrer(manager, { commandeId: commande.id, adresse: dto.adresse });
      return commande;
    });

    // La commande est déjà enregistrée : une alerte manquée ne doit pas la faire échouer
    appelerService('ServiceNotif', 'interne_creer_notification', {
      typeNotification: 'commande_site',
      message: `Nouvelle commande du site : n° ${commande.id}, à confirmer avec le client`,
    }).catch((error) => this.logger.warn(`Alerte de commande non envoyée : ${error.message}`));
    return { codeSuivi: commande.codeSuivi };
  }

  /** Ni nom, ni téléphone, ni adresse : le lien de suivi peut être transféré. */
  async suivre(codeSuivi: string) {
    const commande = await this.dataSource.manager.findOne(Commandes, {
      where: { codeSuivi, typeCommande: TypeCommande.Vente },
      relations: { details: true, paiements: true, livraisons: { evenements: true } },
      relationLoadStrategy: 'query',
    });
    if (!commande) throw new NotFoundException('Commande introuvable. Vérifiez le lien reçu.');
    const produits = await lireProduits(commande.details.map((d) => d.produitId));
    const { id, date, statut, remise, fraisLivraison } = commande;
    return {
      numero: id,
      date,
      statut,
      remise,
      fraisLivraison,
      ...montants(commande),
      articles: commande.details.map(({ produitId, quantite, prixUnitaire }) => ({
        nom: produits.get(produitId)?.nom ?? 'Article',
        quantite,
        prixUnitaire,
      })),
      livraisons: commande.livraisons.map(({ statut, transporteur, numeroSuivi, datePrevue, evenements }) => ({
        statut,
        transporteur,
        numeroSuivi,
        datePrevue,
        evenements: evenements
          .sort((a, b) => a.id - b.id)
          .map(({ statut, date }) => ({ statut, date })),
      })),
    };
  }

  /**
   * Retrouve le client par son téléphone, sans changer sa fiche : n'importe qui peut saisir un numéro.
   * Les 10 derniers chiffres suffisent, avec ou sans indicatif.
   */
  private async trouverClient(manager: EntityManager, { nom, telephone, adresse }: CommandeBoutiqueDto) {
    const connu = await manager
      .createQueryBuilder(Clients, 'client')
      .where("RIGHT(REPLACE(client.telephone, '+', ''), 10) = :fin", { fin: telephone.replace('+', '').slice(-10) })
      .orderBy('client.id')
      .getOne();
    return connu ?? manager.save(manager.create(Clients, { nom, telephone, adresse, canal: Canal.Site }));
  }
}
