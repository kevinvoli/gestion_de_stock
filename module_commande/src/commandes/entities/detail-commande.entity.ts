import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { decimal } from '../montants';
import { Commandes } from './commande.entity';
import { ParBoutique } from 'src/database/boutiques';

@Entity('details_commandes')
export class DetailsCommandes extends ParBoutique {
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
    transformer: decimal,
  })
  prixUnitaire: number;

  /** Prix d'achat du produit au moment de la vente, pour calculer la marge */
  @Column('decimal', { name: 'cout_unitaire', precision: 10, scale: 2, nullable: true, transformer: decimal })
  coutUnitaire: number | null;

  @ManyToOne(() => Commandes, (commande) => commande.details, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'commande_id' })
  commande: Commandes;
}
