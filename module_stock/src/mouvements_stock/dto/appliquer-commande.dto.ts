import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, IsEnum, IsInt, IsNumber, IsOptional, Min, ValidateNested } from 'class-validator';
import { typeMouvement } from '../entities/mouvements_stock.entity';

export class LigneCommandeDto {
  @IsInt()
  produitId: number;

  @IsInt()
  @Min(1)
  quantite: number;

  /** Pour un achat : devient le prix d'achat connu du produit */
  @IsOptional()
  @IsNumber()
  prixAchat?: number;
}

export class AppliquerCommandeDto {
  @IsInt()
  commandeId: number;

  @IsEnum(typeMouvement)
  typeMouvement: typeMouvement;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => LigneCommandeDto)
  lignes: LigneCommandeDto[];
}
