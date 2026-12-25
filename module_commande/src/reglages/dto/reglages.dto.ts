import { Transform } from 'class-transformer';
import { IsOptional, IsString, IsUrl, Matches, MaxLength, MinLength } from 'class-validator';
import { FORMAT_TELEPHONE, Telephone } from 'src/clients/telephone';
import { AdresseImage } from 'src/utils/adresse-image';

const Reseau = () => IsUrl({ protocols: ['https'], require_protocol: true }, { message: 'collez un lien qui commence par https://' });
/** Un champ vidé reprend la valeur par défaut */
const VideEstNul = () => Transform(({ value }) => (typeof value === 'string' && value.trim() === '' ? null : value));

export class ReglagesDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  @VideEstNul()
  nom?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  @VideEstNul()
  slogan?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @VideEstNul()
  presentation?: string | null;

  @IsOptional()
  @AdresseImage()
  logoUrl?: string | null;

  @IsOptional()
  @AdresseImage()
  banniereUrl?: string | null;

  @IsOptional()
  @Matches(/^#[0-9a-f]{6}$/i, { message: 'couleur invalide' })
  couleur?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  @VideEstNul()
  devise?: string | null;

  @IsOptional()
  @Matches(/^\d{1,4}$/, { message: 'indicatif invalide' })
  indicatif?: string | null;

  @IsOptional()
  @Telephone()
  @Matches(FORMAT_TELEPHONE, { message: 'numéro de téléphone invalide' })
  whatsapp?: string | null;

  @IsOptional()
  @Reseau()
  @MaxLength(255)
  tiktok?: string | null;

  @IsOptional()
  @Reseau()
  @MaxLength(255)
  facebook?: string | null;

  @IsOptional()
  @Reseau()
  @MaxLength(255)
  instagram?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  @VideEstNul()
  adresse?: string | null;
}
