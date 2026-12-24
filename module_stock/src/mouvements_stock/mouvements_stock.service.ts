import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Produits } from 'src/produit/entities/produit.entity';
import { Rangements } from 'src/rangements/entities/rangement.entity';
import { appelerService } from 'src/utils/appel-service';
import { CreateMouvementsStockDto } from './dto/create-mouvements_stock.dto';
import { UpdateMouvementsStockDto } from './dto/update-mouvements_stock.dto';
import { AppliquerCommandeDto } from './dto/appliquer-commande.dto';
import { MouvementsStock, typeMouvement } from './entities/mouvements_stock.entity';

/** Effet d'un mouvement sur le stock : positif pour une entrée, négatif pour une sortie. */
const effet = (mouvement: { typeMouvement: typeMouvement; quantite: number }) =>
  mouvement.typeMouvement === typeMouvement.entree ? mouvement.quantite : -mouvement.quantite;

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
      return { mouvement, alertes };
    });
    this.signalerStocksBas(alertes);
    return mouvement;
  }

  findAll() {
    return this.repository.find({
      relations: { produit: true, rangement: true },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const mouvement = await this.repository.findOne({
      where: { id },
      relations: { produit: true, rangement: true },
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
      return alertes;
    });
    this.signalerStocksBas(alertes);
    return true;
  }

  /**
   * Crée un mouvement par produit de la commande. Tout passe ou rien ne passe.
   * Un second appel pour la même commande ne change rien.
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
      const deja = await manager.countBy(MouvementsStock, { commandeId: dto.commandeId });
      if (deja > 0) return [];

      const variations = new Map([...quantites].map(([id, quantite]) => [id, signe * quantite]));
      const alertes = await this.appliquerVariations(manager, produits, variations);
      await manager.save(
        [...quantites].map(([produitId, quantite]) =>
          manager.create(MouvementsStock, {
            produitId,
            quantite,
            typeMouvement: dto.typeMouvement,
            commandeId: dto.commandeId,
          }),
        ),
      );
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
    return mouvement;
  }

  private async verifierRangement(manager: EntityManager, id?: number | null) {
    if (id && !(await manager.existsBy(Rangements, { id }))) {
      throw new BadRequestException('Rangement introuvable');
    }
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
