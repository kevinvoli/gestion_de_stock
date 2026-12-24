import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { Clients } from 'src/clients/entities/client.entity';
import { Fournisseurs } from 'src/fournisseurs/entities/fournisseur.entity';
import { DetailsCommandes } from './detail-commande.entity';

export enum TypeCommande {
  Achat = 'achat',
  Vente = 'vente',
}

export enum StatutCommande {
  EnAttente = 'en attente',
  Validee = 'validée',
  Annulee = 'annulée',
}

@Entity('commandes')
export class Commandes {
  @PrimaryGeneratedColumn()
  id: number;

  /** « achat » auprès d'un fournisseur, ou « vente » à un client */
  @Column('varchar', { name: 'type_commande', length: 50 })
  typeCommande: TypeCommande;

  @Column('datetime', { default: () => 'CURRENT_TIMESTAMP' })
  date: Date;

  @Column('varchar', { length: 50, default: StatutCommande.EnAttente })
  statut: StatutCommande;

  @Column('int', { name: 'client_id', nullable: true })
  clientId: number | null;

  @Column('int', { name: 'fournisseur_id', nullable: true })
  fournisseurId: number | null;

  @ManyToOne(() => Clients, (client) => client.commandes, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'client_id' })
  client: Clients | null;

  @ManyToOne(() => Fournisseurs, (fournisseur) => fournisseur.commandes, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'fournisseur_id' })
  fournisseur: Fournisseurs | null;

  @OneToMany(() => DetailsCommandes, (detail) => detail.commande)
  details: DetailsCommandes[];

  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date;
}
