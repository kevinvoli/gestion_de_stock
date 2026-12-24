import { IsInt, Max, Min } from 'class-validator';

export class PeriodeDto {
  /** Nombre de jours, aujourd'hui compris */
  @IsInt()
  @Min(1)
  @Max(366)
  jours: number;
}
