import { IsString, Length } from 'class-validator';
import { Identifiant } from '../identifiant';

/** Nouveau mot de passe donné par l'administrateur principal à un compte d'une autre boutique */
export class AccesDto {
  @Identifiant()
  email: string;

  @IsString()
  @Length(8, 72)
  password: string;
}
