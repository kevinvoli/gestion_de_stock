import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateRessourceDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  nom: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  serviceName: string;
}
