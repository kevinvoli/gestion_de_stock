import { PartialType } from '@nestjs/mapped-types';
import { IsInt } from 'class-validator';
import { CreateEntrepotDto } from './create-entrepot.dto';

export class UpdateEntrepotDto extends PartialType(CreateEntrepotDto) {
  @IsInt()
  id: number;
}
