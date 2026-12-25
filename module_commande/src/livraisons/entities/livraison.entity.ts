import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { Commandes } from 'src/commandes/entities/commande.entity';
import { decimal } from 'src/commandes/montants';
import { EvenementsLivraison } from './evenement-livraison.entity';
import { ParBoutique } from 'src/database/boutiques';

export enum StatutLivraison {
  Prevue = 'prévue',
  EnCours = 'en cours',
  Livree = 'livrée',
  Echouee = 'échouée',
}

/** Livraison d'une commande : sortante pour une vente, entrante pour un achat. */
@Entity('livraisons')
export class Livraisons extends ParBoutique {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('int', { name: 'commande_id' })
  commandeId: number;

  @Column('varchar', { length: 20, default: StatutLivraison.Prevue })
  statut: StatutLivraison;

  /** Livreur ou société de transport */
  @Column('varchar', { length: 100, nullable: true })
  transporteur: string | null;

  @Column('varchar', { name: 'numero_suivi', length: 100, nullable: true })
  numeroSuivi: string | null;

  @Column('text', { nullable: true })
  adresse: string | null;

  @Column('date', { name: 'date_prevue', nullable: true })
  datePrevue: string | null;

  /** Remplie quand la livraison passe à « livrée » */
  @Column('datetime', { name: 'date_livraison', nullable: true })
  dateLivraison: Date | null;

  /** Ce que la livraison coûte au magasin */
  @Column('decimal', { precision: 10, scale: 2, default: 0, transformer: decimal })
  cout: number;

  /** Note interne, jamais montrée au client */
  @Column('text', { nullable: true })
  note: string | null;

  @ManyToOne(() => Commandes, (commande) => commande.livraisons, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'commande_id' })
  commande: Commandes;

  @OneToMany(() => EvenementsLivraison, (evenement) => evenement.livraison)
  evenements: EvenementsLivraison[];

  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date;
}
