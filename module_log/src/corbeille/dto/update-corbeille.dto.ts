import { PartialType } from '@nestjs/mapped-types';
import { IsInt } from 'class-validator';
import { CreateCorbeilleDto } from './create-corbeille.dto';

export class UpdateCorbeilleDto extends PartialType(CreateCorbeilleDto) {
  @IsInt()
  id: number;
}
