import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { Matches, MaxLength } from 'class-validator';

/** « Awa@Exemple.com » devient « awa@exemple.com », « 07 01-02 03 04 » devient « 0701020304 ». */
export function normaliserIdentifiant(saisie: string) {
  const texte = saisie.trim();
  return texte.includes('@') ? texte.toLowerCase() : texte.replace(/[\s().-]/g, '').replace(/^00/, '+');
}

export const Normalise = () =>
  Transform(({ value }) => (typeof value === 'string' ? normaliserIdentifiant(value) : value));

/** Ce qui sert à se connecter : une adresse e-mail ou un numéro de téléphone. */
export const Identifiant = () =>
  applyDecorators(
    Normalise(),
    MaxLength(100),
    Matches(/^([^\s@]+@[^\s@]+\.[^\s@]+|\+?\d{8,15})$/, { message: 'donnez une adresse e-mail ou un numéro de téléphone' }),
  );
