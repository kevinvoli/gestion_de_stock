import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Canal } from 'src/commandes/canal';
import { Interactions } from 'src/interactions/entities/interaction.entity';
import { Commandes } from 'src/commandes/entities/commande.entity';
import { ParBoutique } from 'src/database/boutiques';

@Entity('clients')
export class Clients extends ParBoutique {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('varchar', { length: 100 })
  nom: string;

  @Column('text', { nullable: true })
  adresse: string | null;

  @Column('varchar', { length: 50, nullable: true })
  contact: string | null;

  /** Chiffres seulement, avec « + » si l'indicatif est donné */
  @Index()
  @Column('varchar', { length: 20, nullable: true })
  telephone: string | null;

  @Column('varchar', { length: 100, nullable: true })
  email: string | null;

  /** Où le client nous a connus */
  @Column('varchar', { length: 20, nullable: true })
  canal: Canal | null;

  @Column('text', { nullable: true })
  note: string | null;

  @OneToMany(() => Interactions, (interaction) => interaction.client)
  interactions: Interactions[];

  @OneToMany(() => Commandes, (commande) => commande.client)
  commandes: Commandes[];

  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date;
}
