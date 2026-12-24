import { IsInt, IsOptional } from 'class-validator';
import { CreateUserDto as InscriptionDto } from 'src/auth/dto/create-user.dto';

export class CreateUserDto extends InscriptionDto {
  @IsInt()
  @IsOptional()
  roleId?: number | null;
}
