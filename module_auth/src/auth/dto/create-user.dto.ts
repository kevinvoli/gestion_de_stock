import { IsString, Length } from 'class-validator';
import { Identifiant } from '../identifiant';

export class CreateUserDto {
  /** Adresse e-mail ou numéro de téléphone */
  @Identifiant()
  email: string;

  // bcrypt ignore ce qui dépasse 72 octets
  @IsString()
  @Length(8, 72)
  password: string;

  @IsString()
  @Length(3, 100)
  name: string;
}
