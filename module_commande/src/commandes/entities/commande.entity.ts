import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { Clients } from 'src/clients/entities/client.entity';
import { Fournisseurs } from 'src/fournisseurs/entities/fournisseur.entity';
import { Campagnes } from 'src/campagnes/entities/campagne.entity';
import { Livraisons } from 'src/livraisons/entities/livraison.entity';
import { Paiements } from 'src/paiements/entities/paiement.entity';
import { Canal } from '../canal';
import { decimal } from '../montants';
import { DetailsCommandes } from './detail-commande.entity';
import { ParBoutique } from 'src/database/boutiques';

export enum TypeCommande {
  Achat = 'achat',
  Vente = 'vente',
}

export enum StatutCommande {
  EnAttente = 'en attente',
  Validee = 'validée',
  Annulee = 'annulée',
  /** Marchandise revenue après validation : le stock est remis comme avant */
  Retournee = 'retournée',
}

@Entity('commandes')
export class Commandes extends ParBoutique {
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

  @Column('varchar', { length: 20, nullable: true })
  canal: Canal | null;

  /** Live, vidéo ou publicité qui a amené la vente */
  @Column('int', { name: 'campagne_id', nullable: true })
  campagneId: number | null;

  @Column('decimal', { precision: 10, scale: 2, default: 0, transformer: decimal })
  remise: number;

  /** Livraison facturée au client. Ce qu'elle coûte est noté dans la livraison. */
  @Column('decimal', { name: 'frais_livraison', precision: 10, scale: 2, default: 0, transformer: decimal })
  fraisLivraison: number;

  @Column('text', { nullable: true })
  note: string | null;

  /** Code secret donné au client pour suivre sa commande sans compte */
  @Column('varchar', { name: 'code_suivi', length: 20, nullable: true, unique: true })
  codeSuivi: string | null;

  @ManyToOne(() => Campagnes, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'campagne_id' })
  campagne: Campagnes | null;

  @ManyToOne(() => Clients, (client) => client.commandes, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'client_id' })
  client: Clients | null;

  @ManyToOne(() => Fournisseurs, (fournisseur) => fournisseur.commandes, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'fournisseur_id' })
  fournisseur: Fournisseurs | null;

  @OneToMany(() => DetailsCommandes, (detail) => detail.commande)
  details: DetailsCommandes[];

  @OneToMany(() => Paiements, (paiement) => paiement.commande)
  paiements: Paiements[];

  @OneToMany(() => Livraisons, (livraison) => livraison.commande)
  livraisons: Livraisons[];

  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date;
}
