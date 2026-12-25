import { IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { AdresseImage } from 'src/utils/adresse-image';

export class CreateProduitDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  nom: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsInt()
  categorieId?: number | null;

  /** Stock de départ. Il évolue ensuite uniquement par les mouvements de stock. */
  @IsInt()
  @Min(0)
  stockActuel: number;

  @IsInt()
  @Min(0)
  seuilAlerte: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  prixVente?: number | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  ancienPrix?: number | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  prixAchat?: number | null;

  /** Affiche le produit dans la boutique, s'il a un prix de vente */
  @IsOptional()
  @IsBoolean()
  enVente?: boolean;

  @IsOptional()
  @AdresseImage()
  imageUrl?: string | null;
}
