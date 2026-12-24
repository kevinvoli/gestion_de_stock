import { PartialType } from '@nestjs/mapped-types';
import { IsInt } from 'class-validator';
import { CreateMouvementsStockDto } from './create-mouvements_stock.dto';

export class UpdateMouvementsStockDto extends PartialType(CreateMouvementsStockDto) {
  @IsInt()
  id: number;
}
