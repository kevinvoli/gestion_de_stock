import { Catch, HttpException, Logger, RpcExceptionFilter } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Observable, throwError } from 'rxjs';
import { QueryFailedError } from 'typeorm';

export interface ErreurRpc {
  statusCode: number;
  message: string;
  errors?: { property: string; messages: string[] }[];
}

const ERREURS_MYSQL: Record<string, ErreurRpc> = {
  ER_DUP_ENTRY: { statusCode: 409, message: 'Cette valeur est déjà utilisée' },
  ER_ROW_IS_REFERENCED_2: {
    statusCode: 409,
    message: "Opération impossible : cet élément est utilisé par d'autres données",
  },
  ER_NO_REFERENCED_ROW_2: { statusCode: 400, message: "Un élément lié n'existe pas" },
  ER_DATA_TOO_LONG: { statusCode: 400, message: 'Une valeur est trop longue' },
};

/** Traduit toute exception en une erreur que la gateway sait convertir en réponse HTTP. */
export function versErreurRpc(exception: any): ErreurRpc {
  if (exception instanceof RpcException) {
    const erreur: any = exception.getError();
    // Erreurs du ValidationPipe
    if (Array.isArray(erreur)) {
      return {
        statusCode: 400,
        message: 'Validation échouée',
        errors: erreur.map((e) => ({
          property: e.property,
          messages: Object.values(e.constraints ?? {}) as string[],
        })),
      };
    }
    if (typeof erreur === 'object') {
      return {
        statusCode: erreur.statusCode ?? erreur.status ?? 500,
        message: erreur.message ?? 'Erreur interne',
      };
    }
    return { statusCode: 500, message: String(erreur) };
  }
  if (exception instanceof HttpException) {
    return { statusCode: exception.getStatus(), message: exception.message };
  }
  if (exception instanceof QueryFailedError) {
    const connue = ERREURS_MYSQL[(exception as any).code];
    if (connue) return connue;
  }
  return { statusCode: 500, message: 'Erreur interne du service' };
}

@Catch()
export class RpcErreurFilter implements RpcExceptionFilter<any> {
  private readonly logger = new Logger(RpcErreurFilter.name);

  catch(exception: any): Observable<any> {
    const erreur = versErreurRpc(exception);
    if (erreur.statusCode >= 500) {
      this.logger.error(exception?.stack ?? exception);
    }
    return throwError(() => erreur);
  }
}
