import { Column, Entity, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from 'typeorm';
import { ParBoutique } from 'src/database/boutiques';

/** Apparence et coordonnées : une seule ligne par boutique. */
@Unique('une_ligne_par_boutique', ['boutiqueId'])
@Entity('reglages')
export class Reglages extends ParBoutique {
  @PrimaryGeneratedColumn()
  id: number;

  /** Les champs vides prennent la valeur par défaut du site */
  @Column('varchar', { length: 60, nullable: true })
  nom: string | null;

  @Column('varchar', { length: 120, nullable: true })
  slogan: string | null;

  @Column('varchar', { length: 500, nullable: true })
  presentation: string | null;

  @Column('varchar', { name: 'logo_url', length: 500, nullable: true })
  logoUrl: string | null;

  @Column('varchar', { name: 'banniere_url', length: 500, nullable: true })
  banniereUrl: string | null;

  @Column('varchar', { length: 7, nullable: true })
  couleur: string | null;

  @Column('varchar', { length: 10, nullable: true })
  devise: string | null;

  @Column('varchar', { length: 4, nullable: true })
  indicatif: string | null;

  @Column('varchar', { length: 20, nullable: true })
  whatsapp: string | null;

  @Column('varchar', { length: 255, nullable: true })
  tiktok: string | null;

  @Column('varchar', { length: 255, nullable: true })
  facebook: string | null;

  @Column('varchar', { length: 255, nullable: true })
  instagram: string | null;

  @Column('varchar', { length: 255, nullable: true })
  adresse: string | null;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}
