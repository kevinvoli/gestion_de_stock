import { Type } from 'class-transformer';
import { IsDate, IsEnum, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { MoyenPaiement, TypePaiement } from '../entities/paiement.entity';

export class CreatePaiementDto {
  @IsInt()
  commandeId: number;

  @IsOptional()
  @IsEnum(TypePaiement)
  type?: TypePaiement;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(99999999.99)
  montant: number;

  @IsEnum(MoyenPaiement)
  moyen: MoyenPaiement;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  reference?: string | null;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  date?: Date;
}
