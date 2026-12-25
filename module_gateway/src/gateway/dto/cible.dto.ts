import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

/** Service et module visés par une requête, passés dans l'adresse. */
export class CibleDto {
  @IsString()
  @IsNotEmpty()
  service: string;

  // Pas de « _ » : impossible de viser une commande interne
  @Matches(/^[a-zA-Z]+$/, { message: 'module invalide' })
  module: string;
}

export class ListeCibleDto extends CibleDto {
  /** Pour les longues listes : donne les lignes plus anciennes que ce numéro */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  avant?: number;
}

export class AppelInterneDto {
  /** Boutique du message qui a provoqué cet appel */
  @IsInt()
  boutique: number;

  @IsString()
  @IsNotEmpty()
  service: string;

  @Matches(/^interne_[a-z_]+$/, { message: 'commande invalide' })
  commande: string;

  @IsNotEmpty()
  data: any;
}
