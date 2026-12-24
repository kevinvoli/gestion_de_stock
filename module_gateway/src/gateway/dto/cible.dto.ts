import { IsNotEmpty, IsString, Matches } from 'class-validator';

/** Service et module visés par une requête, passés dans l'adresse. */
export class CibleDto {
  @IsString()
  @IsNotEmpty()
  service: string;

  // Pas de « _ » : impossible de viser une commande interne
  @Matches(/^[a-zA-Z]+$/, { message: 'module invalide' })
  module: string;
}

export class AppelInterneDto {
  @IsString()
  @IsNotEmpty()
  service: string;

  @Matches(/^interne_[a-z_]+$/, { message: 'commande invalide' })
  commande: string;

  @IsNotEmpty()
  data: any;
}
