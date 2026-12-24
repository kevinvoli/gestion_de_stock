import { PartialType } from '@nestjs/mapped-types';
import { IsInt } from 'class-validator';
import { CreateClientDto } from './create-client.dto';

export class UpdateClientDto extends PartialType(CreateClientDto) {
  @IsInt()
  id: number;
}
