import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateLogDto {
  @IsInt()
  @IsOptional()
  userId?: number | null;

  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  typeAction: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  module: string;

  @IsNotEmpty()
  @IsString()
  description: string;
}
