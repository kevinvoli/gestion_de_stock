import { PartialType } from '@nestjs/mapped-types';
import { IsInt } from 'class-validator';
import { CreateRessourceDto } from './create-ressource.dto';

export class UpdateRessourceDto extends PartialType(CreateRessourceDto) {
  @IsInt()
  id: number;
}
