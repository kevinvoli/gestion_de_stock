import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { Clients } from 'src/clients/entities/client.entity';
import { ParBoutique } from 'src/database/boutiques';

export enum TypeInteraction {
  Appel = 'appel',
  Message = 'message',
  Visite = 'visite',
  Reclamation = 'réclamation',
  Autre = 'autre',
}

/** Échange avec un client, avec la relance à faire s'il y en a une. */
@Entity('interactions')
export class Interactions extends ParBoutique {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('int', { name: 'client_id' })
  clientId: number;

  @Column('varchar', { length: 20 })
  type: TypeInteraction;

  @Column('text')
  contenu: string;

  @Column('datetime', { default: () => 'CURRENT_TIMESTAMP' })
  date: Date;

  @Column('date', { name: 'date_relance', nullable: true })
  dateRelance: string | null;

  @Column('boolean', { name: 'relance_faite', default: false })
  relanceFaite: boolean;

  @ManyToOne(() => Clients, (client) => client.interactions, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'client_id' })
  client: Clients;

  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date;
}
