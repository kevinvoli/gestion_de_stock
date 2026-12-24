import { IsInt, IsOptional, Min } from 'class-validator';

/** Déplace des produits. Un rangement absent veut dire « non rangé ». */
export class CreateTransfertDto {
  @IsInt()
  produitId: number;

  @IsOptional()
  @IsInt()
  deRangementId?: number | null;

  @IsOptional()
  @IsInt()
  versRangementId?: number | null;

  @IsInt()
  @Min(1)
  quantite: number;
}
