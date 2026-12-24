import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsInt } from 'class-validator';
import { CreateLivraisonDto } from './create-livraison.dto';

export class UpdateLivraisonDto extends PartialType(OmitType(CreateLivraisonDto, ['commandeId'] as const)) {
  @IsInt()
  id: number;
}
