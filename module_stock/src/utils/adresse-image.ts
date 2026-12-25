import { applyDecorators } from '@nestjs/common';
import { Matches, MaxLength } from 'class-validator';

/** Image d'un autre site, ou photo envoyée depuis l'application et gardée par la gateway. */
export const AdresseImage = () =>
  applyDecorators(
    MaxLength(500),
    Matches(/^(https?:\/\/[^\s"'<>\\]+|\/photos\/\d+\/[\w-]+\.(jpg|png|webp))$/, { message: "adresse d'image invalide" }),
  );
