import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';
import { StatutBoutique } from '../entities/boutique.entity';

const Slug = () =>
  Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, { message: "l'adresse du site n'accepte que des lettres sans accent, des chiffres et des tirets" });

const Nettoyer = (retirer: RegExp) => Transform(({ value }) => (typeof value === 'string' ? value.replace(retirer, '') : value));
const FORMAT_TELEPHONE = /^\+?\d{8,15}$/;

class InfosBoutiqueDto {
  @IsString()
  @Length(2, 60)
  nom: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  adresse?: string | null;

  @IsString()
  @Length(3, 100)
  responsable: string;

  @Nettoyer(/[\s().-]/g)
  @Matches(FORMAT_TELEPHONE, { message: 'numéro de téléphone invalide' })
  telephone: string;
}

/** Ce que le super administrateur enregistre avant d'inviter la personne */
export class CreateBoutiqueDto extends InfosBoutiqueDto {
  /** Déduit du nom s'il est absent */
  @IsOptional()
  @Slug()
  @Length(2, 40)
  slug?: string;
}

/** Formulaire public « Demander une boutique » */
export class DemandeBoutiqueDto extends InfosBoutiqueDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  message?: string | null;
}

export class UpdateBoutiqueDto {
  @IsOptional()
  @IsString()
  @Length(2, 60)
  nom?: string;

  @IsOptional()
  @Slug()
  @Length(2, 40)
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  adresse?: string | null;

  @IsOptional()
  @IsString()
  @Length(3, 100)
  responsable?: string;

  @IsOptional()
  @Nettoyer(/[\s().-]/g)
  @Matches(FORMAT_TELEPHONE, { message: 'numéro de téléphone invalide' })
  telephone?: string;

  @IsOptional()
  @IsIn([StatutBoutique.Active, StatutBoutique.Suspendue])
  statut?: StatutBoutique;
}

export class AccesBoutiqueDto {
  @IsString()
  @Length(8, 72)
  password: string;
}

/** Ce que la personne invitée saisit pour prouver que l'invitation est la sienne */
export class InvitationDto {
  @Nettoyer(/[\s().-]/g)
  @Matches(FORMAT_TELEPHONE, { message: 'numéro de téléphone invalide' })
  telephone: string;

  @Nettoyer(/\s/g)
  @Matches(/^\d{8}$/, { message: 'le code a 8 chiffres' })
  code: string;
}

/** Informations relues et validées par la personne invitée */
export class ValidationInvitationDto extends InvitationDto {
  @IsString()
  @Length(2, 60)
  nom: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  adresse?: string | null;

  @IsString()
  @Length(3, 100)
  responsable: string;

  @IsString()
  @Length(8, 72, { message: 'choisissez au moins 8 caractères' })
  password: string;
}
