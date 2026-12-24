import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsInt } from 'class-validator';
import { CreateProduitDto } from './create-produit.dto';

export class UpdateProduitDto extends PartialType(OmitType(CreateProduitDto, ['stockActuel'] as const)) {
  @IsInt()
  id: number;
}
