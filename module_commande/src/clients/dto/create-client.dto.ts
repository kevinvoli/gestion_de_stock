import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { Canal } from 'src/commandes/canal';
import { FORMAT_TELEPHONE, Telephone } from '../telephone';

export class CreateClientDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nom: string;

  @IsString()
  @IsOptional()
  adresse?: string | null;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  contact?: string | null;

  @IsOptional()
  @Telephone()
  @Matches(FORMAT_TELEPHONE, { message: 'numéro de téléphone invalide' })
  telephone?: string | null;

  @IsOptional()
  @IsEmail()
  @MaxLength(100)
  email?: string | null;

  @IsOptional()
  @IsEnum(Canal)
  canal?: Canal | null;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  note?: string | null;
}
