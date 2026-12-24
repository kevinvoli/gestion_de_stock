import { IsArray, IsInt, IsOptional } from 'class-validator';

/** Sans `ids`, tous les produits sont lus. */
export class LireProduitsDto {
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  ids?: number[];
}
