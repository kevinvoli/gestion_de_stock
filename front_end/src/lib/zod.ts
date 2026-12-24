import { object, string } from "zod";

export const connexionSchema = object({
  email: string().email(),
  password: string().min(1),
});
