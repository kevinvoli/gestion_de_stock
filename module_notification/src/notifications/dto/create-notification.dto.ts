import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateNotificationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  typeNotification: string;

  @IsOptional()
  @IsInt()
  produitId?: number | null;

  @IsOptional()
  @IsInt()
  userId?: number | null;

  @IsString()
  @IsNotEmpty()
  message: string;
}
