import { Utilisateurs } from "src/auth/entities/Utilisateurs.entity";
import { Permissions } from "src/permission/entities/permission.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from "typeorm";
import { ParBoutique } from "src/database/boutiques";

// Chaque boutique nomme ses rôles comme elle veut
@Unique("nom_par_boutique", ["boutiqueId", "nom"])
@Entity("roles", { schema: "gestion_stock" })
export class Roles extends ParBoutique {
  @PrimaryGeneratedColumn({ type: "int", name: "id",})
  id: number;

  @Column("varchar", { name: "nom", length: 50 })
  nom: string;

  @Column("varchar", { name: "description", nullable: true })
  description: string | null;

  @CreateDateColumn({type:'datetime',  name: 'created_at'})
  createdAt: Date;

  @UpdateDateColumn({type:'datetime', name: 'updated_at'})
  updatedAt: Date;

  @DeleteDateColumn({type:'datetime', name: 'delected_at'})
  delectedAt:Date;

  @ManyToMany(() => Permissions, (permission) => permission.roles, { cascade: true })
  @JoinTable({
    name:'role-permission',
    joinColumn:{name:'roles_id', referencedColumnName:'id'},
    inverseJoinColumn:{name:'permission_id',referencedColumnName:'id'}
  })
  permissions: Permissions[];
 

  @OneToMany(() => Utilisateurs, (utilisateurs) => utilisateurs.role)
  utilisateurs: Utilisateurs[];
}


