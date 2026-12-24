import {
  IsDateString, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min,
} from 'class-validator';
import { Canal } from 'src/commandes/canal';
import { TypeCampagne } from '../entities/campagne.entity';

export class CreateCampagneDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nom: string;

  @IsEnum(TypeCampagne)
  type: TypeCampagne;

  @IsEnum(Canal)
  canal: Canal;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  depense?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2000000000)
  vues?: number | null;

  @IsDateString()
  dateDebut: string;

  @IsOptional()
  @IsDateString()
  dateFin?: string | null;
}
