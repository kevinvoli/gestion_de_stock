import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { CommandesService } from 'src/commandes/commandes.service';
import { Commandes } from 'src/commandes/entities/commande.entity';
import { montants } from 'src/commandes/montants';
import { ListeDto, lot } from 'src/utils/liste';
import { CreatePaiementDto } from './dto/create-paiement.dto';
import { Paiements, TypePaiement } from './entities/paiement.entity';

/** Un paiement ne se modifie pas : on le supprime (avec copie dans la corbeille) et on le saisit de nouveau. */
@Injectable()
export class PaiementsService {
  constructor(
    @InjectRepository(Paiements)
    private readonly repository: Repository<Paiements>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly commandesService: CommandesService,
  ) {}

  create(dto: CreatePaiementDto) {
    return this.dataSource.transaction(async (manager) => {
      const { paye, reste } = await this.lireMontants(manager, dto.commandeId);
      if (dto.type === TypePaiement.Remboursement) {
        if (dto.montant > paye) throw new ConflictException(`Le remboursement dépasse les ${paye} payés`);
      } else if (dto.montant > reste) {
        throw new ConflictException(reste > 0 ? `Il ne reste que ${reste} à payer` : "Il n'y a plus rien à payer");
      }
      return manager.save(manager.create(Paiements, dto));
    });
  }

  findAll(dto: ListeDto) {
    return this.repository.find({ ...lot(dto), relations: { commande: { client: true, fournisseur: true } } });
  }

  async findOne(id: number) {
    const paiement = await this.repository.findOne({
      where: { id },
      relations: { commande: { client: true, fournisseur: true } },
    });
    if (!paiement) throw new NotFoundException('Paiement introuvable');
    return paiement;
  }

  async remove(id: number) {
    const paiement = await this.findOne(id);
    await this.dataSource.transaction(async (manager) => {
      const { paye } = await this.lireMontants(manager, paiement.commandeId);
      if (paiement.type === TypePaiement.Paiement && paye < paiement.montant) {
        throw new ConflictException("Supprimez d'abord le remboursement de cette commande");
      }
      await manager.delete(Paiements, id);
    });
    return true;
  }

  /** Verrouille la commande, pour que deux paiements simultanés se suivent. */
  private async lireMontants(manager: EntityManager, commandeId: number) {
    const commande = await this.commandesService.verrouiller(manager, commandeId);
    // Lecture avec verrou : voit les derniers paiements, pas ceux du début de la transaction
    commande.paiements = await manager.find(Paiements, { where: { commandeId }, lock: { mode: 'pessimistic_write' } });
    const { details } = await manager.findOne(Commandes, { where: { id: commandeId }, relations: { details: true } });
    return montants({ ...commande, details });
  }
}
