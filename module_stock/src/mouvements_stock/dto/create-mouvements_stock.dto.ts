import { Type } from 'class-transformer';
import { IsDate, IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { typeMouvement } from '../entities/mouvements_stock.entity';

export class CreateMouvementsStockDto {
  @IsEnum(typeMouvement)
  typeMouvement: typeMouvement;

  @IsInt()
  @Min(1)
  quantite: number;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  date?: Date;

  @IsOptional()
  @IsInt()
  rangementId?: number | null;

  @IsInt()
  produitId: number;
}
