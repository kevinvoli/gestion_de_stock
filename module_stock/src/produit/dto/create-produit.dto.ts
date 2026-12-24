import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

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
}
