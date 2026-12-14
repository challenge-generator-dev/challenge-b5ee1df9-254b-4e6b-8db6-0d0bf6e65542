import { OrderError } from '../../domain/order.errors';
import { ErrorResponse } from '../../domain/order.model';

export type { ErrorResponse };

/**
 * Resultado neutral que un adaptador HTTP puede convertir en una respuesta
 * Express. El cuerpo conserva el contrato publico de errores del dominio y
 * evita exponer trazas, detalles del SDK o informacion de infraestructura.
 */
export interface HttpErrorMapping {
  status: number;
  body: ErrorResponse;
}

export type HttpErrorResponse = HttpErrorMapping;

/**
 * Puerto de salida para traducir errores conocidos y desconocidos a una
 * respuesta HTTP segura. La implementacion decide el estado concreto; los
 * handlers solo delegan y no duplican reglas de clasificacion de errores.
 */
export interface HttpErrorMapper {
  map(error: unknown): HttpErrorMapping;
}

export type HttpErrorMapperPort = HttpErrorMapper;

export const GENERIC_HTTP_ERROR_MESSAGE =
  'The request could not be processed.';

export function isOrderDomainError(error: unknown): error is OrderError {
  return error instanceof OrderError;
}