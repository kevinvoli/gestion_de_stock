import { randomBytes } from 'node:crypto';
import {
  BadRequestException, ConflictException, HttpException, Injectable, NotFoundException, ServiceUnavailableException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { ListeDto, lot } from 'src/utils/liste';
import { appelerService } from 'src/utils/appel-service';
import { CreateCommandeDto } from './dto/create-commande.dto';
import { UpdateCommandeDto } from './dto/update-commande.dto';
import { Commandes, StatutCommande, TypeCommande } from './entities/commande.entity';
import { montants } from './montants';
import { lireProduits } from './produits';
import { DetailsCommandes } from './entities/detail-commande.entity';
import { Paiements } from 'src/paiements/entities/paiement.entity';

const RELATIONS = {
  client: true, fournisseur: true, campagne: true, details: true, paiements: true, livraisons: true,
};

/** Ajoute le total, le montant payé et le reste à une commande lue avec ses détails et ses paiements. */
const avecMontants = (commande: Commandes) => ({ ...commande, ...montants(commande) });

@Injectable()
export class CommandesService {
  constructor(
    @InjectRepository(Commandes)
    private readonly repository: Repository<Commandes>,
    @InjectRepository(DetailsCommandes)
    private readonly detailsRepository: Repository<DetailsCommandes>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateCommandeDto) {
    const { id } = await this.dataSource.transaction((manager) => this.enregistrer(manager, dto));
    return this.findOne(id);
  }

  /** Crée une commande dans une transaction déjà ouverte. */
  async enregistrer(manager: EntityManager, { details, ...dto }: CreateCommandeDto) {
    this.verifierTiers(dto);
    const commande = await manager.save(
      manager.create(Commandes, { ...dto, codeSuivi: randomBytes(9).toString('base64url') }),
    );
    await this.remplacerDetails(manager, commande.id, details);
    await this.verifierMontants(manager, commande.id);
    return commande;
  }

  async findAll(dto: ListeDto) {
    const commandes = await this.repository.find({
      ...lot(dto),
      relations: RELATIONS,
    });
    return commandes.map(avecMontants);
  }

  findAllDetails(dto: ListeDto) {
    return this.detailsRepository.find(lot(dto));
  }

  async findOne(id: number) {
    const commande = await this.repository.findOne({
      where: { id },
      relations: { ...RELATIONS, livraisons: { evenements: true } },
      relationLoadStrategy: 'query',
    });
    if (!commande) throw new NotFoundException('Commande introuvable');
    return avecMontants(commande);
  }

  async update(id: number, { details, statut, ...dto }: UpdateCommandeDto) {
    if (statut === StatutCommande.Retournee) return this.retourner(id);
    await this.dataSource.transaction(async (manager) => {
      const commande = await this.verrouillerEnAttente(manager, id);
      // Seuls les champs envoyés changent ; null vide un champ
      for (const [champ, valeur] of Object.entries(dto)) if (valeur !== undefined) commande[champ] = valeur;
      this.verifierTiers(commande);
      if (details) await this.remplacerDetails(manager, id, details);
      if (statut) commande.statut = statut;
      await manager.save(commande);
      if (statut !== StatutCommande.Annulee) await this.verifierMontants(manager, id);

      // En dernier : si le stock refuse, toute la modification est annulée.
      if (statut === StatutCommande.Validee) await this.appliquerAuStock(manager, commande);
    });
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.dataSource.transaction(async (manager) => {
      const commande = await this.verrouiller(manager, id);
      if (commande.statut === StatutCommande.Validee) {
        throw new ConflictException('Une commande validée ne peut pas être supprimée');
      }
      if (await manager.existsBy(Paiements, { commandeId: id })) {
        throw new ConflictException('Cette commande a des paiements et ne peut pas être supprimée');
      }
      await manager.delete(Commandes, id);
    });
    return true;
  }

  /** La marchandise revient : le stock est remis comme avant et la vente ne compte plus. */
  private async retourner(id: number) {
    await this.dataSource.transaction(async (manager) => {
      const commande = await this.verrouiller(manager, id);
      if (commande.statut !== StatutCommande.Validee) {
        throw new ConflictException('Seule une commande validée peut être retournée');
      }
      commande.statut = StatutCommande.Retournee;
      await manager.save(commande);
      await this.appliquerAuStock(manager, commande);
    });
    return this.findOne(id);
  }

  async verrouiller(manager: EntityManager, id: number) {
    const commande = await manager.findOne(Commandes, {
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
    if (!commande) throw new NotFoundException('Commande introuvable');
    return commande;
  }

  private async verrouillerEnAttente(manager: EntityManager, id: number) {
    const commande = await this.verrouiller(manager, id);
    if (commande.statut !== StatutCommande.EnAttente) {
      throw new ConflictException(`Cette commande est ${commande.statut} et ne peut plus être modifiée`);
    }
    return commande;
  }

  private verifierTiers(commande: Omit<CreateCommandeDto, 'details'>) {
    if (commande.typeCommande === TypeCommande.Vente) {
      if (!commande.clientId) throw new BadRequestException('Choisissez un client pour une vente');
      commande.fournisseurId = null;
    } else {
      commande.canal = null;
      commande.campagneId = null;
      if (!commande.fournisseurId) throw new BadRequestException('Choisissez un fournisseur pour un achat');
      commande.clientId = null;
    }
  }

  /** La remise ne dépasse pas le prix des articles, et le total ne descend pas sous ce qui est déjà payé. */
  private async verifierMontants(manager: EntityManager, id: number) {
    const commande = await manager.findOne(Commandes, { where: { id }, relations: { details: true, paiements: true } });
    const { total, paye } = montants(commande);
    if (total < commande.fraisLivraison) throw new BadRequestException('La remise dépasse le prix des articles');
    if (total < paye) throw new ConflictException(`Le total ne peut pas être inférieur aux ${paye} déjà payés`);
  }

  private async remplacerDetails(manager: EntityManager, commandeId: number, details: CreateCommandeDto['details']) {
    // Les produits sont dans un autre service : aucune clé étrangère ne vérifie qu'ils existent dans cette boutique
    const connus = await lireProduits(details.map((detail) => detail.produitId));
    if (details.some((detail) => !connus.has(detail.produitId))) throw new BadRequestException("Un produit de la commande n'existe pas");
    await manager.delete(DetailsCommandes, { commandeId });
    await manager.save(details.map((detail) => manager.create(DetailsCommandes, { ...detail, commandeId })));
  }

  /** Un achat fait entrer les produits en stock, une vente les fait sortir ; un retour fait l'inverse. */
  private async appliquerAuStock(manager: EntityManager, commande: Commandes) {
    const lignes = await manager.findBy(DetailsCommandes, { commandeId: commande.id });
    const retour = commande.statut === StatutCommande.Retournee;
    const achat = commande.typeCommande === TypeCommande.Achat;
    if (!achat && !retour) await this.noterCouts(manager, lignes);
    try {
      await appelerService('ServiceStock', 'interne_appliquer_commande', {
        commandeId: commande.id,
        typeMouvement: achat !== retour ? 'entrée' : 'sortie',
        lignes: lignes.map(({ produitId, quantite, prixUnitaire }) => ({
          produitId,
          quantite,
          ...(achat && !retour ? { prixAchat: prixUnitaire } : {}),
        })),
      });
    } catch (error) {
      const reponse = error.response;
      if (reponse && reponse.status < 500) {
        throw new HttpException(reponse.data.message, reponse.status);
      }
      throw new ServiceUnavailableException("Le stock n'a pas pu être mis à jour, réessayez");
    }
  }

  /** Garde le prix d'achat du jour : la marge d'une vente passée ne bouge plus. */
  private async noterCouts(manager: EntityManager, lignes: DetailsCommandes[]) {
    const produits = await lireProduits(lignes.map((ligne) => ligne.produitId));
    for (const ligne of lignes) ligne.coutUnitaire = produits.get(ligne.produitId)?.prixAchat ?? null;
    await manager.save(lignes);
  }
}
