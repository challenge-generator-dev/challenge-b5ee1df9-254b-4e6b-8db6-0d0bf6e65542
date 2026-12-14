import type { Request, Response } from 'express';

import type { GetOrderPort } from '../../../application/get-order/get-order.port';
import {
  OrderError,
  OrderNotFoundError,
  OrderValidationError,
} from '../../../domain/order.errors';
import type { ErrorResponse } from '../../../domain/order.model';
import type { HttpErrorMapper } from '../http-error-mapper.port';

/** Resultado ya normalizado que el handler necesita para responder. */
interface MappedHttpError {
  status: number;
  body: ErrorResponse;
}

const GENERIC_ERROR_BODY: ErrorResponse = {
  code: 'INTERNAL_ERROR',
  message: 'Ocurrió un error interno al procesar la orden.',
};

function defaultBodyForStatus(status: number): ErrorResponse {
  if (status === 400) {
    return { code: 'VALIDATION_ERROR', message: 'La petición no es válida.' };
  }
  if (status === 404) {
    return { code: 'NOT_FOUND', message: 'La orden solicitada no existe.' };
  }
  if (status === 409) {
    return {
      code: 'CONFLICT',
      message: 'La operación entra en conflicto con el estado actual de la orden.',
    };
  }
  return { ...GENERIC_ERROR_BODY };
}

/** Invoca el puerto de mapeo de errores sin acoplarse a una firma concreta. */
function invokeMapper(mapper: HttpErrorMapper, error: unknown): MappedHttpError | null {
  if (!mapper) {
    return null;
  }
  const target = mapper as unknown;
  try {
    if (typeof target === 'function') {
      return normalizeMapped((target as (value: unknown) => unknown)(error));
    }
    const record = target as Record<string, unknown>;
    const methodNames = ['map', 'toHttp', 'toHttpError', 'toResponse', 'mapError', 'handle'];
    for (const methodName of methodNames) {
      const candidate = record[methodName];
      if (typeof candidate === 'function') {
        const result = (candidate as (value: unknown) => unknown).call(record, error);
        return normalizeMapped(result);
      }
    }
  } catch {
    return null;
  }
  return null;
}

function normalizeMapped(result: unknown): MappedHttpError | null {
  if (!result || typeof result !== 'object') {
    return null;
  }
  const record = result as Record<string, unknown>;
  const rawStatus =
    typeof record.status === 'number' ? record.status : record.statusCode;
  if (typeof rawStatus !== 'number' || rawStatus < 400 || rawStatus > 599) {
    return null;
  }

  const bodyCandidate = (record.body ?? record.error) as unknown;
  if (bodyCandidate && typeof bodyCandidate === 'object') {
    const bodyRecord = bodyCandidate as Record<string, unknown>;
    if (typeof bodyRecord.code === 'string' && typeof bodyRecord.message === 'string') {
      return {
        status: rawStatus,
        body: { code: bodyRecord.code, message: bodyRecord.message },
      };
    }
  }
  if (typeof record.code === 'string' && typeof record.message === 'string') {
    return {
      status: rawStatus,
      body: { code: record.code, message: record.message },
    };
  }
  return { status: rawStatus, body: defaultBodyForStatus(rawStatus) };
}

function fallbackError(error: unknown): MappedHttpError {
  if (error instanceof OrderError) {
    const code = String(error.code);
    if (code.includes('VALIDATION')) {
      return { status: 400, body: { code, message: error.message } };
    }
    if (code.includes('ALREADY_EXISTS') || code.includes('DUPLICATE')) {
      return { status: 409, body: { code, message: error.message } };
    }
    if (code.includes('NOT_FOUND')) {
      return { status: 404, body: { code, message: error.message } };
    }
  }
  return { status: 500, body: { ...GENERIC_ERROR_BODY } };
}

function mapErrorToHttp(mapper: HttpErrorMapper, error: unknown): MappedHttpError {
  return invokeMapper(mapper, error) ?? fallbackError(error);
}

/** Handler HTTP de lectura: valida el identificador y delega en el caso de uso. */
export class GetOrderHandler {
  constructor(
    private readonly getOrder: GetOrderPort,
    private readonly errorMapper: HttpErrorMapper,
  ) {}

  async handle(request: Request, response: Response): Promise<void> {
    try {
      const orderId = this.parseOrderId(request.params.orderId);
      const order = await this.getOrder.execute(orderId);
      if (!order) {
        throw new OrderNotFoundError(orderId);
      }
      response.status(200).json(order);
    } catch (error) {
      const mapped = mapErrorToHttp(this.errorMapper, error);
      response.status(mapped.status).json(mapped.body);
    }
  }

  private parseOrderId(raw: unknown): string {
    if (typeof raw !== 'string' || raw.trim().length === 0) {
      throw new OrderValidationError(
        'El identificador de la orden es obligatorio.',
        ['orderId debe ser un texto no vacío.'],
      );
    }
    return raw.trim();
  }
}

/** Fábrica para componer el handler desde el adaptador de rutas. */
export function createGetOrderHandler(
  getOrder: GetOrderPort,
  errorMapper: HttpErrorMapper,
): (request: Request, response: Response) => Promise<void> {
  const handler = new GetOrderHandler(getOrder, errorMapper);
  return handler.handle.bind(handler);
}

/** Alias con el nombre que consume el adaptador de rutas. */
export const getOrderHandler = createGetOrderHandler;

export default GetOrderHandler;