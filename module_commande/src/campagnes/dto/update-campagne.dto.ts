import { PartialType } from '@nestjs/mapped-types';
import { IsInt } from 'class-validator';
import { CreateCampagneDto } from './create-campagne.dto';

export class UpdateCampagneDto extends PartialType(CreateCampagneDto) {
  @IsInt()
  id: number;
}
