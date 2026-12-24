import { PartialType } from '@nestjs/mapped-types';
import { IsInt } from 'class-validator';
import { CreateFournisseurDto } from './create-fournisseur.dto';

export class UpdateFournisseurDto extends PartialType(CreateFournisseurDto) {
  @IsInt()
  id: number;
}
