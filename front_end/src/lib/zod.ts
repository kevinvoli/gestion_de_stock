import { object, string } from "zod";

export const connexionSchema = object({
  /** Adresse e-mail ou numéro de téléphone */
  email: string().trim().min(1).max(100),
  password: string().min(1),
  rester: string().optional(),
});
