import { IsArray, IsInt, IsOptional } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';
import { CreateRoleDto } from './create-role.dto';

/** Droits d'un rôle, avec en option son nom et sa description. */
export class AssignPermissionsDto extends PartialType(CreateRoleDto) {
  @IsInt()
  id: number;

  /** Identifiants des permissions : la liste remplace l'ancienne. */
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  permissions?: number[];
}
