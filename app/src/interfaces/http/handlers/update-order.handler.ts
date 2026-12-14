import type { Request, Response } from 'express';

import type { UpdateOrderPort } from '../../../application/update-order/update-order.port';
import { OrderError, OrderValidationError } from '../../../domain/order.errors';
import type {
  ErrorResponse,
  OrderItem,
  UpdateOrderInput,
} from '../../../domain/order.model';
import type { HttpErrorMapper } from '../http-error-mapper.port';
import type { OrderRequestDto } from '../order.http.dto';

/** Resultado ya normalizado que el handler necesita para responder. */
interface MappedHttpError {
  status: number;
  body: ErrorResponse;
}

const GENERIC_ERROR_BODY: ErrorResponse = {
  code: 'INTERNAL_ERROR',
  message: 'Ocurrió un error interno al procesar la orden.',
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** Valida la lista de productos sin depender de los tipos de Express. */
function parseItems(raw: unknown, errors: string[]): OrderItem[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) {
    errors.push('items debe ser una lista con al menos un producto.');
    return undefined;
  }

  const items: OrderItem[] = [];
  raw.forEach((entry: unknown, index: number) => {
    if (typeof entry !== 'object' || entry === null) {
      errors.push(`items[${index}] debe ser un objeto.`);
      return;
    }
    const candidate = entry as Record<string, unknown>;
    const productId = candidate.productId;
    const quantity = candidate.quantity;
    const unitPrice = candidate.unitPrice;

    const validProductId = isNonEmptyString(productId);
    const validQuantity =
      typeof quantity === 'number' && Number.isInteger(quantity) && quantity > 0;
    const validUnitPrice =
      typeof unitPrice === 'number' && Number.isFinite(unitPrice) && unitPrice >= 0;

    if (!validProductId) {
      errors.push(`items[${index}].productId es obligatorio y debe ser un texto no vacío.`);
    }
    if (!validQuantity) {
      errors.push(`items[${index}].quantity debe ser un entero positivo.`);
    }
    if (!validUnitPrice) {
      errors.push(`items[${index}].unitPrice debe ser un número finito mayor o igual que cero.`);
    }

    if (isNonEmptyString(productId) && validQuantity && validUnitPrice) {
      items.push({
        productId: productId.trim(),
        quantity: quantity as number,
        unitPrice: unitPrice as number,
      });
    }
  });

  return items;
}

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

/** Handler HTTP de actualización: valida los cambios y delega en el caso de uso. */
export class UpdateOrderHandler {
  constructor(
    private readonly updateOrder: UpdateOrderPort,
    private readonly errorMapper: HttpErrorMapper,
  ) {}

  async handle(request: Request, response: Response): Promise<void> {
    try {
      const orderId = this.parseOrderId(request.params.orderId);
      const input = this.parseBody(request.body);
      const order = await this.updateOrder.execute(orderId, input);
      response.status(200).json(order);
    } catch (error) {
      const mapped = mapErrorToHttp(this.errorMapper, error);
      response.status(mapped.status).json(mapped.body);
    }
  }

  private parseOrderId(raw: unknown): string {
    if (!isNonEmptyString(raw)) {
      throw new OrderValidationError(
        'El identificador de la orden es obligatorio.',
        ['orderId debe ser un texto no vacío.'],
      );
    }
    return raw.trim();
  }

  private parseBody(body: unknown): UpdateOrderInput {
    const dto = (body ?? {}) as OrderRequestDto;
    const raw = dto as unknown as Record<string, unknown>;
    const errors: string[] = [];
    const input: UpdateOrderInput = {};

    if (raw.items !== undefined) {
      const items = parseItems(raw.items, errors);
      if (items && items.length > 0) {
        input.items = items;
      }
    }

    if (raw.total !== undefined) {
      if (typeof raw.total !== 'number' || !Number.isFinite(raw.total) || raw.total <= 0) {
        errors.push('total debe ser un número finito mayor que cero.');
      } else {
        input.total = raw.total;
      }
    }

    if (raw.shippingAddress !== undefined) {
      if (!isNonEmptyString(raw.shippingAddress)) {
        errors.push('shippingAddress debe ser un texto no vacío cuando se envía.');
      } else {
        input.shippingAddress = raw.shippingAddress.trim();
      }
    }

    if (errors.length > 0) {
      throw new OrderValidationError(
        'La petición para actualizar la orden no es válida.',
        errors,
      );
    }

    if (
      input.items === undefined &&
      input.total === undefined &&
      input.shippingAddress === undefined
    ) {
      throw new OrderValidationError(
        'La petición para actualizar la orden no contiene cambios.',
        ['Envía al menos uno de estos campos: items, total, shippingAddress.'],
      );
    }

    return input;
  }
}

/** Fábrica para componer el handler desde el adaptador de rutas. */
export function createUpdateOrderHandler(
  updateOrder: UpdateOrderPort,
  errorMapper: HttpErrorMapper,
): (request: Request, response: Response) => Promise<void> {
  const handler = new UpdateOrderHandler(updateOrder, errorMapper);
  return handler.handle.bind(handler);
}

/** Exportación con el nombre pedido por el módulo de rutas. */
export const updateOrderHandler = createUpdateOrderHandler;

export default UpdateOrderHandler;