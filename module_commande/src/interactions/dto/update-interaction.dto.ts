import { PartialType } from '@nestjs/mapped-types';
import { IsInt } from 'class-validator';
import { CreateInteractionDto } from './create-interaction.dto';

export class UpdateInteractionDto extends PartialType(CreateInteractionDto) {
  @IsInt()
  id: number;
}
