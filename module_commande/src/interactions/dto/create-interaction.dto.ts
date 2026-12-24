import { Type } from 'class-transformer';
import {
  IsBoolean, IsDate, IsDateString, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength,
} from 'class-validator';
import { TypeInteraction } from '../entities/interaction.entity';

export class CreateInteractionDto {
  @IsInt()
  clientId: number;

  @IsEnum(TypeInteraction)
  type: TypeInteraction;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  contenu: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  date?: Date;

  /** Jour où il faut recontacter le client */
  @IsOptional()
  @IsDateString()
  dateRelance?: string | null;

  @IsOptional()
  @IsBoolean()
  relanceFaite?: boolean;
}
