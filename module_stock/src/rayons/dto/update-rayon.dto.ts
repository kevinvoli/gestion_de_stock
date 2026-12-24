import { PartialType } from '@nestjs/mapped-types';
import { IsInt } from 'class-validator';
import { CreateRayonDto } from './create-rayon.dto';

export class UpdateRayonDto extends PartialType(CreateRayonDto) {
  @IsInt()
  id: number;
}
