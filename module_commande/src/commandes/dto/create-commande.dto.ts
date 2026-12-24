import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, IsDate, IsEnum, IsInt, IsNumber, IsOptional, Max, Min, ValidateNested } from 'class-validator';
import { TypeCommande } from '../entities/commande.entity';

export class DetailCommandeDto {
  @IsInt()
  produitId: number;

  @IsInt()
  @Min(1)
  quantite: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  prixUnitaire: number;
}

export class CreateCommandeDto {
  @IsEnum(TypeCommande)
  typeCommande: TypeCommande;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  date?: Date;

  /** Obligatoire pour une vente */
  @IsOptional()
  @IsInt()
  clientId?: number | null;

  /** Obligatoire pour un achat */
  @IsOptional()
  @IsInt()
  fournisseurId?: number | null;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => DetailCommandeDto)
  details: DetailCommandeDto[];
}
