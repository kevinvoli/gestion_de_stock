import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Livraisons, StatutLivraison } from './livraison.entity';
import { ParBoutique } from 'src/database/boutiques';

/** Étape passée d'une livraison. */
@Entity('evenements_livraison')
export class EvenementsLivraison extends ParBoutique {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('int', { name: 'livraison_id' })
  livraisonId: number;

  @Column('varchar', { length: 20 })
  statut: StatutLivraison;

  @CreateDateColumn({ type: 'datetime' })
  date: Date;

  @ManyToOne(() => Livraisons, (livraison) => livraison.evenements, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'livraison_id' })
  livraison: Livraisons;
}
