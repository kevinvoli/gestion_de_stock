import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Canal } from 'src/commandes/canal';
import { decimal } from 'src/commandes/montants';
import { ParBoutique } from 'src/database/boutiques';

export enum TypeCampagne {
  Live = 'live',
  Video = 'vidéo',
  Publicite = 'publicité',
  Influenceur = 'influenceur',
  Promotion = 'promotion',
}

/** Live, vidéo, publicité… dont on veut mesurer les ventes. */
@Entity('campagnes')
export class Campagnes extends ParBoutique {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('varchar', { length: 100 })
  nom: string;

  @Column('varchar', { length: 20 })
  type: TypeCampagne;

  @Column('varchar', { length: 20 })
  canal: Canal;

  @Column('decimal', { precision: 10, scale: 2, default: 0, transformer: decimal })
  depense: number;

  /** Nombre de vues, relevé à la main dans TikTok ou un autre réseau */
  @Column('int', { nullable: true })
  vues: number | null;

  @Column('date', { name: 'date_debut' })
  dateDebut: string;

  @Column('date', { name: 'date_fin', nullable: true })
  dateFin: string | null;

  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date;
}
