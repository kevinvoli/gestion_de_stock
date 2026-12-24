import { BadRequestException, ConflictException, HttpException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { ListeDto, lot } from 'src/utils/liste';
import { appelerService } from 'src/utils/appel-service';
import { CreateCommandeDto } from './dto/create-commande.dto';
import { UpdateCommandeDto } from './dto/update-commande.dto';
import { Commandes, StatutCommande, TypeCommande } from './entities/commande.entity';
import { DetailsCommandes } from './entities/detail-commande.entity';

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

  async create({ details, ...dto }: CreateCommandeDto) {
    this.verifierTiers(dto);
    const id = await this.dataSource.transaction(async (manager) => {
      const commande = await manager.save(manager.create(Commandes, dto));
      await this.remplacerDetails(manager, commande.id, details);
      return commande.id;
    });
    return this.findOne(id);
  }

  findAll(dto: ListeDto) {
    return this.repository.find({
      ...lot(dto),
      relations: { client: true, fournisseur: true, details: true },
    });
  }

  findAllDetails(dto: ListeDto) {
    return this.detailsRepository.find(lot(dto));
  }

  async findOne(id: number) {
    const commande = await this.repository.findOne({
      where: { id },
      relations: { client: true, fournisseur: true, details: true },
    });
    if (!commande) throw new NotFoundException('Commande introuvable');
    return commande;
  }

  async update(id: number, { details, statut, ...dto }: UpdateCommandeDto) {
    await this.dataSource.transaction(async (manager) => {
      const commande = await this.verrouillerEnAttente(manager, id);
      const { typeCommande, date, clientId, fournisseurId } = dto;
      manager.merge(Commandes, commande, { typeCommande, date });
      if (clientId !== undefined) commande.clientId = clientId;
      if (fournisseurId !== undefined) commande.fournisseurId = fournisseurId;
      this.verifierTiers(commande);
      if (details) await this.remplacerDetails(manager, id, details);
      if (statut) commande.statut = statut;
      await manager.save(commande);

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
      await manager.delete(Commandes, id);
    });
    return true;
  }

  private async verrouiller(manager: EntityManager, id: number) {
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

  private verifierTiers(commande: Pick<CreateCommandeDto, 'typeCommande' | 'clientId' | 'fournisseurId'>) {
    if (commande.typeCommande === TypeCommande.Vente) {
      if (!commande.clientId) throw new BadRequestException('Choisissez un client pour une vente');
      commande.fournisseurId = null;
    } else {
      if (!commande.fournisseurId) throw new BadRequestException('Choisissez un fournisseur pour un achat');
      commande.clientId = null;
    }
  }

  private async remplacerDetails(manager: EntityManager, commandeId: number, details: CreateCommandeDto['details']) {
    await manager.delete(DetailsCommandes, { commandeId });
    await manager.save(details.map((detail) => manager.create(DetailsCommandes, { ...detail, commandeId })));
  }

  /** Un achat fait entrer les produits en stock, une vente les fait sortir. */
  private async appliquerAuStock(manager: EntityManager, commande: Commandes) {
    const lignes = await manager.findBy(DetailsCommandes, { commandeId: commande.id });
    try {
      await appelerService('ServiceStock', 'interne_appliquer_commande', {
        commandeId: commande.id,
        typeMouvement: commande.typeCommande === TypeCommande.Achat ? 'entrée' : 'sortie',
        lignes: lignes.map(({ produitId, quantite }) => ({ produitId, quantite })),
      });
    } catch (error) {
      const reponse = error.response;
      if (reponse && reponse.status < 500) {
        throw new HttpException(reponse.data.message, reponse.status);
      }
      throw new ServiceUnavailableException("Le stock n'a pas pu être mis à jour, réessayez");
    }
  }
}
