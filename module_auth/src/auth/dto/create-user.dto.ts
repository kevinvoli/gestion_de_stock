import { IsEmail, IsString, Length, MaxLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  @MaxLength(100)
  email: string;

  // bcrypt ignore ce qui dépasse 72 octets
  @IsString()
  @Length(8, 72)
  password: string;

  @IsString()
  @Length(3, 100)
  name: string;
}
