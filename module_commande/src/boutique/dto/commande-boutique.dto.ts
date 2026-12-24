import { Type } from 'class-transformer';
import {
  ArrayMaxSize, ArrayNotEmpty, IsArray, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Max, MaxLength, Min,
  ValidateNested,
} from 'class-validator';
import { FORMAT_TELEPHONE, Telephone } from 'src/clients/telephone';

export class LigneBoutiqueDto {
  @IsInt()
  produitId: number;

  @IsInt()
  @Min(1)
  @Max(1000)
  quantite: number;
}

/** Commande passée par un client. Aucun prix n'est accepté : ils sont lus dans le stock. */
export class CommandeBoutiqueDto {
  @IsString()
  @IsNotEmpty({ message: 'indiquez votre nom' })
  @MaxLength(100)
  nom: string;

  @Telephone()
  @Matches(FORMAT_TELEPHONE, { message: 'numéro de téléphone invalide' })
  telephone: string;

  @IsString()
  @IsNotEmpty({ message: 'indiquez où livrer' })
  @MaxLength(500)
  adresse: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string | null;

  /** Campagne du lien suivi par le client */
  @IsOptional()
  @IsInt()
  campagneId?: number | null;

  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => LigneBoutiqueDto)
  lignes: LigneBoutiqueDto[];
}

export class SuiviDto {
  @Matches(/^[\w-]{12}$/, { message: 'code de suivi invalide' })
  code: string;
}
