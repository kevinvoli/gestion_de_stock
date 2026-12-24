import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateClientDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nom: string;

  @IsString()
  @IsOptional()
  adresse?: string | null;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  contact?: string | null;
}
