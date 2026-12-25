import { IsDate, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";


export class CreateJournalServiceDto {
  /** Absent quand la boutique n'est pas encore connue (connexion) : la principale */
  @IsOptional()
  @IsInt()
  boutiqueId?: number;

  @IsNotEmpty()
  @IsNumber()
  serviceSource: number | null;

  @IsNotEmpty()
  @IsNumber()
  serviceCible: number | null;
  
  @IsNotEmpty()
  @IsString()
  statut: string | null;
  
  @IsNotEmpty()
  @IsString()
  tempsReponse: string | null;
   
}
