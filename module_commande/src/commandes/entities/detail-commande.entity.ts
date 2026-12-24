import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Commandes } from './commande.entity';

@Entity('details_commandes')
export class DetailsCommandes {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('int', { name: 'commande_id', nullable: true })
  commandeId: number;

  /** Produit du service de stock */
  @Column('int', { name: 'produit_id', nullable: true })
  produitId: number;

  @Column('int')
  quantite: number;

  @Column('decimal', {
    name: 'prix_unitaire',
    precision: 10,
    scale: 2,
    transformer: { to: (valeur: number) => valeur, from: Number },
  })
  prixUnitaire: number;

  @ManyToOne(() => Commandes, (commande) => commande.details, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'commande_id' })
  commande: Commandes;
}
