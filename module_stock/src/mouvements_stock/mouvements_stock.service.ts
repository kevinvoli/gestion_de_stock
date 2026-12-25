import { randomUUID } from 'node:crypto';
import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { dansMaBoutique } from 'src/database/boutiques';
import { ListeDto, lot } from 'src/utils/liste';
import { Produits } from 'src/produit/entities/produit.entity';
import { Rangements } from 'src/rangements/entities/rangement.entity';
import { appelerService } from 'src/utils/appel-service';
import { CreateMouvementsStockDto } from './dto/create-mouvements_stock.dto';
import { CreateTransfertDto } from './dto/create-transfert.dto';
import { UpdateMouvementsStockDto } from './dto/update-mouvements_stock.dto';
import { AppliquerCommandeDto } from './dto/appliquer-commande.dto';
import { MouvementsStock, typeMouvement } from './entities/mouvements_stock.entity';

/** Effet d'un mouvement sur le stock : positif pour une entrée, négatif pour une sortie. */
const effet = (mouvement: { typeMouvement: typeMouvement; quantite: number }) =>
  mouvement.typeMouvement === typeMouvement.entree ? mouvement.quantite : -mouvement.quantite;

/** Quantité d'un produit qui n'est dans aucun rangement. */
const nonRange = (produit: Produits, rangees: Map<number, number>) =>
  [...rangees.values()].reduce((reste, quantite) => reste - quantite, produit.stockActuel);

/** Endroit où se trouve un produit ; `rangementId` null : non rangé. */
type Place = { produitId: number; rangementId?: number | null };

@Injectable()
export class MouvementsStockService {
  private readonly logger = new Logger(MouvementsStockService.name);

  constructor(
    @InjectRepository(MouvementsStock)
    private readonly repository: Repository<MouvementsStock>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateMouvementsStockDto) {
    const { mouvement, alertes } = await this.dataSource.transaction(async (manager) => {
      await this.verifierRangement(manager, dto.rangementId);
      const alertes = await this.modifierStocks(manager, new Map([[dto.produitId, effet(dto)]]));
      const mouvement = await manager.save(manager.create(MouvementsStock, dto));
      if (effet(dto) < 0) await this.verifierPlace(manager, dto);
      return { mouvement, alertes };
    });
    this.signalerStocksBas(alertes);
    return mouvement;
  }

  /** Le stock total ne change pas : une sortie d'un côté, une entrée de l'autre. */
  async transferer({ produitId, deRangementId = null, versRangementId = null, quantite }: CreateTransfertDto) {
    if (deRangementId === versRangementId) {
      throw new BadRequestException('Choisissez deux rangements différents');
    }
    return this.dataSource.transaction(async (manager) => {
      await this.verifierRangement(manager, deRangementId);
      await this.verifierRangement(manager, versRangementId);
      await this.verrouillerProduits(manager, [produitId]);
      const commun = { produitId, quantite, transfertId: randomUUID() };
      const [, entree] = await manager.save([
        manager.create(MouvementsStock, { ...commun, typeMouvement: typeMouvement.sortie, rangementId: deRangementId }),
        manager.create(MouvementsStock, { ...commun, typeMouvement: typeMouvement.entree, rangementId: versRangementId }),
      ]);
      await this.verifierPlace(manager, { produitId, rangementId: deRangementId });
      return entree;
    });
  }

  /** Quantité de chaque produit dans chaque rangement, et quantité non rangée. */
  async stockParRangement() {
    const lignes: { produitId: number; rangementId: number | null; quantite: string }[] = await this.dataSource.query(
      `SELECT places.produitId, places.rangementId, SUM(places.quantite) AS quantite
       FROM (
         SELECT id AS produitId, NULL AS rangementId, stock_actuel AS quantite FROM produits WHERE ${dansMaBoutique()}
         UNION ALL
         SELECT produit_id, NULL, IF(type_mouvement = ?, -quantite, quantite)
         FROM mouvements_stock WHERE rangement_id IS NOT NULL AND ${dansMaBoutique()}
         UNION ALL
         SELECT produit_id, rangement_id, IF(type_mouvement = ?, quantite, -quantite)
         FROM mouvements_stock WHERE rangement_id IS NOT NULL AND ${dansMaBoutique()}
       ) AS places
       GROUP BY places.produitId, places.rangementId
       HAVING SUM(places.quantite) <> 0
       ORDER BY places.produitId, places.rangementId`,
      [typeMouvement.entree, typeMouvement.entree],
    );
    const produits = new Map((await this.dataSource.manager.find(Produits)).map((p) => [p.id, p]));
    const rangements = new Map(
      (await this.dataSource.manager.find(Rangements, { relations: { rayon: { entrepot: true } } })).map((r) => [r.id, r]),
    );
    return lignes.map(({ produitId, rangementId, quantite }, i) => ({
      id: i + 1,
      produit: produits.get(produitId) ?? null,
      rangement: rangements.get(rangementId) ?? null,
      quantite: Number(quantite),
    }));
  }

  findAll(dto: ListeDto) {
    return this.repository.find({ ...lot(dto), relations: { produit: true, rangement: { rayon: true } } });
  }

  async findOne(id: number) {
    const mouvement = await this.repository.findOne({
      where: { id },
      relations: { produit: true, rangement: { rayon: true } },
    });
    if (!mouvement) throw new NotFoundException('Mouvement introuvable');
    return mouvement;
  }

  /** Annule l'effet de l'ancien mouvement puis applique le nouveau, dans la même transaction. */
  async update(id: number, dto: UpdateMouvementsStockDto) {
    const alertes = await this.dataSource.transaction(async (manager) => {
      const ancien = await this.verrouillerMouvement(manager, id);
      const copie = manager.create(MouvementsStock, { ...ancien });
      const nouveau: MouvementsStock = manager.merge(MouvementsStock, copie, { ...dto });
      await this.verifierRangement(manager, dto.rangementId);

      const variations = new Map([[ancien.produitId, -effet(ancien)]]);
      variations.set(nouveau.produitId, (variations.get(nouveau.produitId) ?? 0) + effet(nouveau));
      const alertes = await this.modifierStocks(manager, variations);
      await manager.save(nouveau);
      // Annuler une entrée ou ajouter une sortie vide un peu la place concernée
      if (effet(ancien) > 0) await this.verifierPlace(manager, ancien);
      if (effet(nouveau) < 0) await this.verifierPlace(manager, nouveau);
      return alertes;
    });
    this.signalerStocksBas(alertes);
    return this.findOne(id);
  }

  async remove(id: number) {
    const alertes = await this.dataSource.transaction(async (manager) => {
      const mouvement = await this.verrouillerMouvement(manager, id);
      const alertes = await this.modifierStocks(
        manager,
        new Map([[mouvement.produitId, -effet(mouvement)]]),
      );
      await manager.delete(MouvementsStock, id);
      if (effet(mouvement) > 0) await this.verifierPlace(manager, mouvement);
      return alertes;
    });
    this.signalerStocksBas(alertes);
    return true;
  }

  /**
   * Crée les mouvements de la commande. Tout passe ou rien ne passe.
   * Un achat arrive « non rangé ». Une vente prend d'abord le stock non rangé, puis les rangements.
   * Un retour est le mouvement inverse de la commande.
   * Un second appel identique ne change rien.
   */
  async appliquerCommande(dto: AppliquerCommandeDto) {
    const quantites = new Map<number, number>();
    for (const { produitId, quantite } of dto.lignes) {
      quantites.set(produitId, (quantites.get(produitId) ?? 0) + quantite);
    }
    const alertes = await this.dataSource.transaction(async (manager) => {
      const signe = dto.typeMouvement === typeMouvement.entree ? 1 : -1;
      // Verrouille d'abord les produits, pour que deux appels simultanés se suivent.
      const produits = await this.verrouillerProduits(manager, [...quantites.keys()]);
      const deja = await manager.countBy(MouvementsStock, {
        commandeId: dto.commandeId,
        typeMouvement: dto.typeMouvement,
      });
      if (deja > 0) return [];

      const prelevements: { produitId: number; rangementId: number | null; quantite: number }[] = [];
      for (const produit of produits) {
        const quantite = quantites.get(produit.id);
        prelevements.push(
          ...(signe > 0
            ? [{ produitId: produit.id, rangementId: null, quantite }]
            : await this.repartirSortie(manager, produit, quantite)),
        );
      }

      const variations = new Map([...quantites].map(([id, quantite]) => [id, signe * quantite]));
      const alertes = await this.appliquerVariations(manager, produits, variations);
      await manager.save(
        prelevements.map((prelevement) =>
          manager.create(MouvementsStock, {
            ...prelevement,
            typeMouvement: dto.typeMouvement,
            commandeId: dto.commandeId,
          }),
        ),
      );
      for (const { produitId, prixAchat } of dto.lignes) {
        if (prixAchat !== undefined) await manager.update(Produits, produitId, { prixAchat });
      }
      return alertes;
    });
    this.signalerStocksBas(alertes);
    return true;
  }

  private async verrouillerMouvement(manager: EntityManager, id: number) {
    const mouvement = await manager.findOne(MouvementsStock, {
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
    if (!mouvement) throw new NotFoundException('Mouvement introuvable');
    if (mouvement.commandeId) {
      throw new ConflictException('Ce mouvement vient d’une commande validée et ne peut pas être modifié');
    }
    if (mouvement.transfertId) {
      throw new ConflictException('Ce mouvement fait partie d’un transfert : corrigez-le par un transfert inverse');
    }
    return mouvement;
  }

  private async verifierRangement(manager: EntityManager, id?: number | null) {
    if (id && !(await manager.existsBy(Rangements, { id }))) {
      throw new BadRequestException('Rangement introuvable');
    }
  }

  /**
   * Quantités d'un produit par rangement, à lire après avoir verrouillé le produit.
   * FOR UPDATE : lit les dernières valeurs, pas celles du début de la transaction.
   */
  private async quantitesRangees(manager: EntityManager, produitId: number) {
    const lignes: { rangementId: number; quantite: string }[] = await manager.query(
      `SELECT rangement_id AS rangementId, SUM(IF(type_mouvement = ?, quantite, -quantite)) AS quantite
       FROM mouvements_stock
       WHERE produit_id = ? AND rangement_id IS NOT NULL AND ${dansMaBoutique()}
       GROUP BY rangement_id
       ORDER BY rangement_id
       FOR UPDATE`,
      [typeMouvement.entree, produitId],
    );
    return new Map(lignes.map((ligne) => [ligne.rangementId, Number(ligne.quantite)]));
  }

  /** À appeler après avoir enregistré les changements : refuse une place devenue négative. */
  private async verifierPlace(manager: EntityManager, { produitId, rangementId }: Place) {
    const produit = await manager.findOne(Produits, { where: { id: produitId }, lock: { mode: 'pessimistic_write' } });
    const rangees = await this.quantitesRangees(manager, produitId);
    const reste = rangementId ? (rangees.get(rangementId) ?? 0) : nonRange(produit, rangees);
    if (reste >= 0) return;
    throw new ConflictException(
      rangementId
        ? `Il manque ${-reste} « ${produit.nom} » dans ce rangement`
        : `Il manque ${-reste} « ${produit.nom} » hors rangement : choisissez le rangement à vider`,
    );
  }

  private async repartirSortie(manager: EntityManager, produit: Produits, quantite: number) {
    const rangees = await this.quantitesRangees(manager, produit.id);
    const places: [number | null, number][] = [[null, nonRange(produit, rangees)], ...rangees];
    const prelevements: { produitId: number; rangementId: number | null; quantite: number }[] = [];
    let reste = quantite;
    for (const [rangementId, disponible] of places) {
      const pris = Math.min(reste, Math.max(0, disponible));
      if (pris > 0) prelevements.push({ produitId: produit.id, rangementId, quantite: pris });
      reste -= pris;
    }
    // Un stock total insuffisant est refusé ensuite, par appliquerVariations
    if (reste > 0) prelevements.push({ produitId: produit.id, rangementId: null, quantite: reste });
    return prelevements;
  }

  /** Verrouille les produits toujours dans le même ordre, pour éviter les interblocages. */
  private async verrouillerProduits(manager: EntityManager, ids: number[]) {
    const produits: Produits[] = [];
    for (const id of [...ids].sort((a, b) => a - b)) {
      const produit = await manager.findOne(Produits, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!produit) throw new BadRequestException(`Le produit n° ${id} n'existe pas`);
      produits.push(produit);
    }
    return produits;
  }

  private async modifierStocks(manager: EntityManager, variations: Map<number, number>) {
    const produits = await this.verrouillerProduits(manager, [...variations.keys()]);
    return this.appliquerVariations(manager, produits, variations);
  }

  /** Met à jour les stocks et renvoie les produits qui viennent d'atteindre leur seuil d'alerte. */
  private async appliquerVariations(
    manager: EntityManager,
    produits: Produits[],
    variations: Map<number, number>,
  ) {
    const alertes: Produits[] = [];
    for (const produit of produits) {
      const avant = produit.stockActuel;
      const apres = avant + variations.get(produit.id);
      if (apres < 0) {
        throw new ConflictException(`Stock insuffisant pour « ${produit.nom} » (disponible : ${avant})`);
      }
      await manager.update(Produits, produit.id, { stockActuel: apres });
      produit.stockActuel = apres;
      if (avant > produit.seuilAlerte && apres <= produit.seuilAlerte) alertes.push(produit);
    }
    return alertes;
  }

  /** L'alerte est un plus : si le service des notifications est arrêté, le mouvement reste valide. */
  private signalerStocksBas(produits: Produits[]) {
    for (const produit of produits) {
      appelerService('ServiceNotif', 'interne_creer_notification', {
        typeNotification: 'stock_bas',
        produitId: produit.id,
        message: `Stock bas : il reste ${produit.stockActuel} « ${produit.nom} » (seuil : ${produit.seuilAlerte})`,
      }).catch((error) => this.logger.warn(`Alerte de stock non envoyée : ${error.message}`));
    }
  }
}
