import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Commandes } from 'src/commandes/entities/commande.entity';
import { decimal } from 'src/commandes/montants';
import { ParBoutique } from 'src/database/boutiques';

export enum TypePaiement {
  Paiement = 'paiement',
  Remboursement = 'remboursement',
}

export enum MoyenPaiement {
  Especes = 'espèces',
  MobileMoney = 'mobile money',
  Carte = 'carte',
  Virement = 'virement',
  Autre = 'autre',
}

@Entity('paiements')
export class Paiements extends ParBoutique {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('int', { name: 'commande_id' })
  commandeId: number;

  @Column('varchar', { length: 20, default: TypePaiement.Paiement })
  type: TypePaiement;

  @Column('decimal', { precision: 10, scale: 2, transformer: decimal })
  montant: number;

  @Column('varchar', { length: 20 })
  moyen: MoyenPaiement;

  /** Numéro de transaction, de reçu ou de chèque */
  @Column('varchar', { length: 100, nullable: true })
  reference: string | null;

  @Column('datetime', { default: () => 'CURRENT_TIMESTAMP' })
  date: Date;

  @ManyToOne(() => Commandes, (commande) => commande.paiements, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'commande_id' })
  commande: Commandes;

  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;
}
