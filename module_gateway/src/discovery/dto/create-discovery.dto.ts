import { IsNotEmpty, IsNumberString, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateDiscoveryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nom: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  host: string;

  @IsNumberString()
  port: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(15)
  protocole: string;

  /** Vérifiée par CleServiceGuard */
  @IsString()
  @IsOptional()
  cleApi?: string;
}
