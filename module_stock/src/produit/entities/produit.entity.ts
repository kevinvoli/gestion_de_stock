import { Categories } from "src/categorie/entities/categorie.entity";
import { MouvementsStock } from "src/mouvements_stock/entities/mouvements_stock.entity";
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { ParBoutique } from "src/database/boutiques";

/** MySQL renvoie les décimaux sous forme de texte */
const nombre = {
  to: (valeur: number | null) => valeur,
  from: (valeur: string | null) => (valeur === null ? null : Number(valeur)),
};

@Index("categorie_id", ["categorieId"], {})
@Entity("produits", { schema: "gestion_stock" })
export class Produits extends ParBoutique {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id: number;

  @Column("varchar", { name: "nom", length: 100 })
  nom: string;

  @Column("text", { name: "description", nullable: true })
  description: string | null;

  @Column("int", { name: "categorie_id", nullable: true })
  categorieId: number | null;

  @Column("int", { name: "stock_actuel" })
  stockActuel: number;

  @Column("int", { name: "seuil_alerte" })
  seuilAlerte: number;

  /** Prix proposé aux clients ; vide tant qu'il n'est pas connu */
  @Column("decimal", { name: "prix_vente", precision: 10, scale: 2, nullable: true, transformer: nombre })
  prixVente: number | null;

  /** Prix d'avant la promotion, barré dans la boutique s'il dépasse le prix de vente */
  @Column("decimal", { name: "ancien_prix", precision: 10, scale: 2, nullable: true, transformer: nombre })
  ancienPrix: number | null;

  /** Dernier prix payé au fournisseur, mis à jour par les achats validés */
  @Column("decimal", { name: "prix_achat", precision: 10, scale: 2, nullable: true, transformer: nombre })
  prixAchat: number | null;

  /** Visible par les clients dans la boutique */
  @Column("boolean", { name: "en_vente", default: false })
  enVente: boolean;

  @Column("varchar", { name: "image_url", length: 500, nullable: true })
  imageUrl: string | null;

  // @OneToMany(
  //   () => DetailsCommandes,
  //   (detailsCommandes) => detailsCommandes.produit
  // )
  // detailsCommandes: DetailsCommandes[];

  @OneToMany(
    () => MouvementsStock,
    (mouvementsStock) => mouvementsStock.produit
  )
  mouvementsStocks: MouvementsStock[];

  // @OneToMany(() => Notifications, (notifications) => notifications.produit)
  // notifications: Notifications[];

  @ManyToOne(() => Categories, (categories) => categories.produits, {
    onDelete: "RESTRICT",
    onUpdate: "RESTRICT",
  })
  @JoinColumn([{ name: "categorie_id", referencedColumnName: "id" }])
  categorie: Categories;

   @CreateDateColumn({type:'datetime',  name: 'created_at'})
    createdAt: Date;
  
    @UpdateDateColumn({type:'datetime', name: 'updated_at'})
    updatedAt: Date;
  
    @DeleteDateColumn({type:'datetime', name: 'delected_at'})
    delectedAt:Date;
}
