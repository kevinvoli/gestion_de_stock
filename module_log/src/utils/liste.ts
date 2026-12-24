import { IsInt, IsOptional } from 'class-validator';
import { LessThan } from 'typeorm';

/** Demande d'une liste qui grandit sans cesse : `avant` donne les lignes plus anciennes que ce numéro. */
export class ListeDto {
  @IsOptional()
  @IsInt()
  avant?: number;
}

/** Les 1 000 lignes les plus récentes. Le frontend compte sur ce nombre (TAILLE_LOT). */
export const lot = ({ avant }: ListeDto) => ({
  where: avant ? { id: LessThan(avant) } : {},
  order: { id: 'DESC' as const },
  take: 1000,
});
