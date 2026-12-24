import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Commandes } from 'src/commandes/entities/commande.entity';

@Entity('fournisseurs')
export class Fournisseurs {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('varchar', { length: 100 })
  nom: string;

  @Column('text', { nullable: true })
  adresse: string | null;

  @Column('varchar', { length: 50, nullable: true })
  contact: string | null;

  @OneToMany(() => Commandes, (commande) => commande.fournisseur)
  commandes: Commandes[];

  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date;
}
