import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateCorbeilleDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  typeElement: string;

  @IsNotEmpty()
  @IsString()
  contenu: string;
}
