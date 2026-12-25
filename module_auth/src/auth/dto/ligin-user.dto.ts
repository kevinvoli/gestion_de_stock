import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Normalise } from '../identifiant';

export class LoginUserDto {
  /** Adresse e-mail ou numéro de téléphone */
  @Normalise()
  @IsString()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  /** Rester connecté longtemps, sur son propre téléphone */
  @IsOptional()
  @IsBoolean()
  rester?: boolean;
}
