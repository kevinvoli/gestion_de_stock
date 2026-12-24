import { Type } from 'class-transformer';
import {
  ArrayNotEmpty, IsArray, IsDate, IsEnum, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min, ValidateNested,
} from 'class-validator';
import { Canal } from '../canal';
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

  /** Où la vente a été faite */
  @IsOptional()
  @IsEnum(Canal)
  canal?: Canal | null;

  @IsOptional()
  @IsInt()
  campagneId?: number | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  remise?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  fraisLivraison?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string | null;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => DetailCommandeDto)
  details: DetailCommandeDto[];
}
