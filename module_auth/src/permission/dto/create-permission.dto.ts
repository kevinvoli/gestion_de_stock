import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { Action } from '../entities/permission.entity';

export class CreatePermissionDto {
  /** Par défaut : « action ressource » */
  @IsOptional()
  @IsString()
  @MaxLength(50)
  nom?: string;

  @IsEnum(Action)
  action: Action;

  /** Nom d'une ressource existante */
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  module: string;
}
