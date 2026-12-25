import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export enum StatutBoutique {
  /** Demandée depuis le site : le super administrateur accepte ou refuse */
  Demandee = 'demandée',
  /** Inscrite par le super administrateur, en attente de la personne qui la tiendra */
  Invitee = 'invitée',
  /** Validée, en cours de création */
  Preparation = 'préparation',
  Active = 'active',
  Suspendue = 'suspendue',
}

/** Liste des boutiques. Les autres tables portent leur numéro dans boutique_id. */
@Entity('boutiques')
export class Boutiques {
  @PrimaryGeneratedColumn()
  id: number;

  /** Nom dans les adresses : /boutique/<slug> */
  @Index('slug', { unique: true })
  @Column('varchar', { length: 40 })
  slug: string;

  @Column('varchar', { length: 60 })
  nom: string;

  /** Où se trouve la boutique */
  @Column('varchar', { length: 255, nullable: true })
  adresse: string | null;

  /** Personne qui tient la boutique */
  @Column('varchar', { length: 100, nullable: true })
  responsable: string | null;

  /** Son téléphone, qui lui sert à valider l'invitation puis à se connecter */
  @Column('varchar', { length: 20, nullable: true })
  telephone: string | null;

  /** Ce que la personne a écrit en demandant sa boutique */
  @Column('varchar', { length: 500, nullable: true })
  message: string | null;

  @Column('varchar', { length: 20, default: StatutBoutique.Invitee })
  statut: StatutBoutique;

  @Column('varchar', { name: 'code_empreinte', length: 64, nullable: true, select: false })
  codeEmpreinte: string | null;

  @Column('datetime', { name: 'code_expire', nullable: true })
  codeExpire: Date | null;

  /** Codes faux reçus depuis la dernière invitation */
  @Column('int', { name: 'code_essais', default: 0, select: false })
  codeEssais: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}
