import { Transform } from 'class-transformer';

/** « 07 01-02.03 04 » devient « 0701020304 », et « 00225… » devient « +225… ». */
export const normaliserTelephone = (saisie: string) =>
  saisie.replace(/[\s().-]/g, '').replace(/^00/, '+');

/** Range le numéro sous une forme unique avant sa validation. */
export const Telephone = () =>
  Transform(({ value }) => (typeof value === 'string' ? normaliserTelephone(value) : value));

export const FORMAT_TELEPHONE = /^\+?\d{8,15}$/;
