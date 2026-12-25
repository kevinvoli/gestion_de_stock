import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ParBoutique } from 'src/database/boutiques';

export enum StatutNotification {
  NonLu = 'non-lu',
  Lu = 'lu',
}

@Entity('notifications')
export class Notifications extends ParBoutique {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('varchar', { name: 'type_notification', length: 50 })
  typeNotification: string;

  @Column('int', { name: 'produit_id', nullable: true })
  produitId: number | null;

  /** Destinataire. Vide : la notification s'adresse à tous. */
  @Column('int', { name: 'user_id', nullable: true })
  userId: number | null;

  @Column('text')
  message: string;

  @Column('datetime', { name: 'date_envoi', default: () => 'CURRENT_TIMESTAMP' })
  dateEnvoi: Date;

  @Column('varchar', { length: 20, default: StatutNotification.NonLu })
  status: StatutNotification;
}
