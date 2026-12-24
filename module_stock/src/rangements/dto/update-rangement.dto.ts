import { PartialType } from '@nestjs/mapped-types';
import { IsInt } from 'class-validator';
import { CreateRangementDto } from './create-rangement.dto';

export class UpdateRangementDto extends PartialType(CreateRangementDto) {
  @IsInt()
  id: number;
}
