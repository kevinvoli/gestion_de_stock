import { IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, IsUrl, Max, MaxLength, Min } from 'class-validator';

export class CreateProduitDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  nom: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsInt()
  categorieId: number;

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
  @IsUrl({ protocols: ['https', 'http'], require_protocol: true })
  @MaxLength(500)
  imageUrl?: string | null;
}
