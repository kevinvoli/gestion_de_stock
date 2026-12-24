import { PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsInt, IsOptional } from 'class-validator';
import { StatutCommande } from '../entities/commande.entity';
import { CreateCommandeDto } from './create-commande.dto';

export class UpdateCommandeDto extends PartialType(CreateCommandeDto) {
  @IsInt()
  id: number;

  /** Passer à « validée » met le stock à jour. */
  @IsOptional()
  @IsEnum(StatutCommande)
  statut?: StatutCommande;
}
