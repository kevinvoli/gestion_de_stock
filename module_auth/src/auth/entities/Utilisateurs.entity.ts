import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Roles } from "src/role/entities/roles.entity";



@Index("email", ["email"], { unique: true })
@Index("role_id", ["roleId"], {})
@Entity("utilisateurs", { schema: "gestion_stock" })
export class Utilisateurs {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id: number;

  @Column("varchar", { name: "nom", length: 100 })
  name: string;

  @Column("varchar", { name: "email", unique: true, length: 100 })
  email: string;

  @Column("varchar", { name: "password", length: 255, select: false })
  password: string;

  @Column("int", { name: "role_id", nullable: true })
  roleId: number | null;

  @ManyToOne(() => Roles, (roles) => roles.utilisateurs, {
    onDelete: "RESTRICT",
    onUpdate: "RESTRICT",
  })
  @JoinColumn([{ name: "role_id", referencedColumnName: "id" }])
  role: Roles;

  @Column({ select: false })
  salt: string;

  @Column({default:false})
  isAdmin:boolean;


  @CreateDateColumn({type:'datetime',  name: 'created_at'})
  createdAt: Date;

  @UpdateDateColumn({type:'datetime', name: 'updated_at'})
  updatedAt: Date;

  @DeleteDateColumn({type:'datetime', name: 'delected_at'})
  delectedAt:Date;

    
}
