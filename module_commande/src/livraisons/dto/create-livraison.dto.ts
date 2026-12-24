import {
  IsDateString, IsEnum, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min,
} from 'class-validator';
import { StatutLivraison } from '../entities/livraison.entity';

export class CreateLivraisonDto {
  @IsInt()
  commandeId: number;

  @IsOptional()
  @IsEnum(StatutLivraison)
  statut?: StatutLivraison;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  transporteur?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  numeroSuivi?: string | null;

  /** Vide : l'adresse du client est reprise */
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  adresse?: string | null;

  @IsOptional()
  @IsDateString()
  datePrevue?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  cout?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string | null;
}
