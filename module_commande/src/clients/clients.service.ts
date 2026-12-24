import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Commandes, StatutCommande, TypeCommande } from 'src/commandes/entities/commande.entity';
import { arrondir, montants } from 'src/commandes/montants';
import { Interactions } from 'src/interactions/entities/interaction.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { Clients } from './entities/client.entity';

const JOURS_INACTIF = 90;
const ACHATS_FIDELE = 3;

function resumer(achats?: { nombre: number; dernier: Date }) {
  if (!achats) return { nombreAchats: 0, dernierAchat: null, segment: 'prospect' };
  const jours = (Date.now() - new Date(achats.dernier).getTime()) / 86400000;
  const segment = jours > JOURS_INACTIF ? 'inactif' : achats.nombre >= ACHATS_FIDELE ? 'fidèle' : 'récent';
  return { nombreAchats: achats.nombre, dernierAchat: achats.dernier, segment };
}

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Clients)
    private readonly repository: Repository<Clients>,
  ) {}

  create(dto: CreateClientDto) {
    return this.repository.save(this.repository.create(dto));
  }

  /** Clients avec leur segment, calculé sur leurs achats validés. */
  async findAll() {
    const [clients, achats] = await Promise.all([this.repository.find({ order: { nom: 'ASC' } }), this.lireAchats()]);
    return clients.map((client) => ({ ...client, ...resumer(achats.get(client.id)) }));
  }

  /** Tout ce qu'il faut savoir avant de répondre à un client. */
  async resume(id: number) {
    const client = await this.findOne(id);
    const { manager } = this.repository;
    const [achats, commandes, interactions] = await Promise.all([
      this.lireAchats(id),
      manager.find(Commandes, {
        where: { clientId: id },
        relations: { details: true, paiements: true },
        relationLoadStrategy: 'query',
        order: { id: 'DESC' },
        take: 1000,
      }),
      manager.find(Interactions, { where: { clientId: id }, order: { id: 'DESC' }, take: 50 }),
    ]);
    const avecMontants = commandes.map((commande) => ({ ...commande, ...montants(commande) }));
    const validees = avecMontants.filter((commande) => commande.statut === StatutCommande.Validee);
    return {
      ...client,
      ...resumer(achats.get(id)),
      totalAchats: arrondir(validees.reduce((somme, c) => somme + c.total, 0)),
      reste: arrondir(validees.reduce((somme, c) => somme + c.reste, 0)),
      commandes: avecMontants.slice(0, 20).map(({ id, date, statut, total, reste, codeSuivi }) => ({
        id, date, statut, total, reste, codeSuivi,
      })),
      interactions,
    };
  }

  private async lireAchats(clientId?: number) {
    const requete = this.repository.manager
      .createQueryBuilder(Commandes, 'c')
      .select('c.client_id', 'clientId')
      .addSelect('COUNT(*)', 'nombre')
      .addSelect('MAX(c.date)', 'dernier')
      .where('c.type_commande = :type AND c.statut = :statut', { type: TypeCommande.Vente, statut: StatutCommande.Validee })
      .groupBy('c.client_id');
    if (clientId) requete.andWhere('c.client_id = :clientId', { clientId });
    const lignes = await requete.getRawMany<{ clientId: number; nombre: string; dernier: Date }>();
    return new Map(lignes.map(({ clientId, nombre, dernier }) => [clientId, { nombre: Number(nombre), dernier }]));
  }

  async findOne(id: number) {
    const ligne = await this.repository.findOne({ where: { id } });
    if (!ligne) throw new NotFoundException('Client introuvable');
    return ligne;
  }

  async update(id: number, dto: UpdateClientDto) {
    await this.findOne(id);
    await this.repository.save({ ...dto, id });
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.repository.delete(id);
    return true;
  }
}
