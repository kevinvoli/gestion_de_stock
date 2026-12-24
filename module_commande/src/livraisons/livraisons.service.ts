import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Clients } from 'src/clients/entities/client.entity';
import { CommandesService } from 'src/commandes/commandes.service';
import { Commandes, StatutCommande, TypeCommande } from 'src/commandes/entities/commande.entity';
import { ListeDto, lot } from 'src/utils/liste';
import { CreateLivraisonDto } from './dto/create-livraison.dto';
import { UpdateLivraisonDto } from './dto/update-livraison.dto';
import { EvenementsLivraison } from './entities/evenement-livraison.entity';
import { Livraisons, StatutLivraison } from './entities/livraison.entity';

const PARTIE = [StatutLivraison.EnCours, StatutLivraison.Livree];

@Injectable()
export class LivraisonsService {
  constructor(
    @InjectRepository(Livraisons)
    private readonly repository: Repository<Livraisons>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly commandesService: CommandesService,
  ) {}

  async create(dto: CreateLivraisonDto) {
    const { id } = await this.dataSource.transaction((manager) => this.enregistrer(manager, dto));
    return this.findOne(id);
  }

  /** Crée une livraison dans une transaction déjà ouverte. */
  async enregistrer(manager: EntityManager, dto: CreateLivraisonDto) {
    const commande = await this.commandesService.verrouiller(manager, dto.commandeId);
    const statut = dto.statut ?? StatutLivraison.Prevue;
    this.verifierDepart(commande, statut);
    const client = commande.clientId && (await manager.findOneBy(Clients, { id: commande.clientId }));
    const livraison = await manager.save(
      manager.create(Livraisons, {
        ...dto,
        adresse: dto.adresse || (client ? client.adresse : null),
        dateLivraison: statut === StatutLivraison.Livree ? new Date() : null,
      }),
    );
    await manager.save(manager.create(EvenementsLivraison, { livraisonId: livraison.id, statut }));
    return livraison;
  }

  findAll(dto: ListeDto) {
    return this.repository.find({ ...lot(dto), relations: { commande: { client: true, fournisseur: true } } });
  }

  async findOne(id: number) {
    const livraison = await this.repository.findOne({
      where: { id },
      relations: { commande: { client: true, fournisseur: true }, evenements: true },
    });
    if (!livraison) throw new NotFoundException('Livraison introuvable');
    return livraison;
  }

  async update(id: number, dto: UpdateLivraisonDto) {
    const { commandeId } = await this.findOne(id);
    await this.dataSource.transaction(async (manager) => {
      const commande = await this.commandesService.verrouiller(manager, commandeId);
      const livraison = await manager.findOne(Livraisons, { where: { id }, lock: { mode: 'pessimistic_write' } });
      if (!livraison) throw new NotFoundException('Livraison introuvable');
      if (dto.statut && dto.statut !== livraison.statut) {
        this.verifierDepart(commande, dto.statut);
        livraison.dateLivraison = dto.statut === StatutLivraison.Livree ? new Date() : null;
        await manager.save(manager.create(EvenementsLivraison, { livraisonId: id, statut: dto.statut }));
      }
      for (const [champ, valeur] of Object.entries(dto)) if (valeur !== undefined) livraison[champ] = valeur;
      await manager.save(livraison);
    });
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.repository.delete(id);
    return true;
  }

  /** Le stock sort à la validation : une vente non validée ne peut donc pas partir. */
  private verifierDepart(commande: Commandes, statut: StatutLivraison) {
    if (!PARTIE.includes(statut)) return;
    if (commande.statut === StatutCommande.Annulee) throw new ConflictException('Cette commande est annulée');
    if (commande.typeCommande === TypeCommande.Vente && commande.statut === StatutCommande.EnAttente) {
      throw new ConflictException("Validez d'abord la commande, pour sortir les produits du stock");
    }
  }
}
