import { Request, RequestHandler, Response } from 'express';
import {
  OrderAlreadyExistsError,
  OrderNotFoundError,
  OrderPersistenceError,
  OrderValidationError,
} from '../../../domain/order.errors';
import { ErrorResponse } from '../../../domain/order.model';
import { DeleteOrderPort } from '../../../application/delete-order/delete-order.port';
import { HttpErrorMapper } from '../http-error-mapper.port';

interface ResolvedHttpError {
  statusCode: number;
  body: ErrorResponse;
}

type ErrorMapperFunction = (error: unknown) => unknown;

interface ErrorMapperShape {
  map?: ErrorMapperFunction;
  toHttp?: ErrorMapperFunction;
  mapError?: ErrorMapperFunction;
  toHttpResponse?: ErrorMapperFunction;
}

interface DeleteOrderHandlerDependencies {
  deleteOrder?: DeleteOrderPort;
  deleteOrderUseCase?: DeleteOrderPort;
  deleteOrderPort?: DeleteOrderPort;
  useCase?: DeleteOrderPort;
  errorMapper?: HttpErrorMapper;
  httpErrorMapper?: HttpErrorMapper;
  mapper?: HttpErrorMapper;
  [key: string]: unknown;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isErrorResponse = (value: unknown): value is ErrorResponse =>
  isRecord(value) &&
  typeof value.code === 'string' &&
  typeof value.message === 'string';

const isDeleteOrderPort = (value: unknown): value is DeleteOrderPort =>
  isRecord(value) && typeof value.execute === 'function';

/**
 * Normaliza la respuesta del mapper para que el handler solo dependa del
 * contrato HTTP y no de detalles de infraestructura.
 */
const normalizeMappedError = (mapped: unknown): ResolvedHttpError | null => {
  if (Array.isArray(mapped) && mapped.length >= 2) {
    return normalizeMappedError({ statusCode: mapped[0], body: mapped[1] });
  }

  if (!isRecord(mapped)) {
    return null;
  }

  const rawStatus = mapped.statusCode ?? mapped.status ?? mapped.httpStatus;
  const statusCode =
    typeof rawStatus === 'number' &&
    Number.isInteger(rawStatus) &&
    rawStatus >= 400 &&
    rawStatus <= 599
      ? rawStatus
      : 500;

  const rawBody =
    mapped.body ?? mapped.error ?? mapped.response ?? mapped.payload;

  if (isErrorResponse(rawBody)) {
    return {
      statusCode,
      body: { code: rawBody.code, message: rawBody.message },
    };
  }

  if (isErrorResponse(mapped)) {
    return {
      statusCode,
      body: { code: mapped.code, message: mapped.message },
    };
  }

  return null;
};

const invokeErrorMapper = (
  errorMapper: HttpErrorMapper,
  error: unknown
): unknown => {
  const candidate: unknown = errorMapper;

  if (typeof candidate === 'function') {
    return (candidate as ErrorMapperFunction)(error);
  }

  if (!isRecord(candidate)) {
    return undefined;
  }

  const mapper = candidate as unknown as ErrorMapperShape;
  const methods = [
    mapper.map,
    mapper.toHttp,
    mapper.mapError,
    mapper.toHttpResponse,
  ];
  const method = methods.find(
    (candidateMethod): candidateMethod is ErrorMapperFunction =>
      typeof candidateMethod === 'function'
  );

  return method?.call(candidate, error);
};

const internalErrorResponse = (): ResolvedHttpError => ({
  statusCode: 500,
  body: {
    code: 'INTERNAL_ERROR',
    message: 'Error interno del servidor.',
  },
});

/**
 * Respaldo para pruebas del handler que no inyectan un mapper. El flujo HTTP
 * normal siempre delega primero en HttpErrorMapper.
 */
const mapKnownError = (error: unknown): ResolvedHttpError => {
  if (error instanceof OrderValidationError) {
    return {
      statusCode: 400,
      body: { code: error.code, message: error.message },
    };
  }

  if (error instanceof OrderNotFoundError) {
    return {
      statusCode: 404,
      body: { code: error.code, message: error.message },
    };
  }

  if (error instanceof OrderAlreadyExistsError) {
    return {
      statusCode: 409,
      body: { code: error.code, message: error.message },
    };
  }

  if (error instanceof OrderPersistenceError) {
    return {
      statusCode: 500,
      body: { code: error.code, message: 'Error interno del servidor.' },
    };
  }

  return internalErrorResponse();
};

const resolveHttpError = (
  errorMapper: HttpErrorMapper | undefined,
  error: unknown
): ResolvedHttpError => {
  if (!errorMapper) {
    return mapKnownError(error);
  }

  try {
    return (
      normalizeMappedError(invokeErrorMapper(errorMapper, error)) ??
      mapKnownError(error)
    );
  } catch {
    return mapKnownError(error);
  }
};

const resolveDependencies = (
  deleteOrderOrDependencies: DeleteOrderPort | DeleteOrderHandlerDependencies,
  errorMapper?: HttpErrorMapper
): { deleteOrder: DeleteOrderPort; errorMapper?: HttpErrorMapper } => {
  if (isDeleteOrderPort(deleteOrderOrDependencies)) {
    return {
      deleteOrder: deleteOrderOrDependencies,
      errorMapper,
    };
  }

  const dependencies = deleteOrderOrDependencies;
  const deleteOrder =
    dependencies.deleteOrder ??
    dependencies.deleteOrderUseCase ??
    dependencies.deleteOrderPort ??
    dependencies.useCase;
  const resolvedMapper =
    errorMapper ??
    dependencies.errorMapper ??
    dependencies.httpErrorMapper ??
    dependencies.mapper;

  if (!deleteOrder) {
    throw new Error(
      'DeleteOrderPort es obligatorio para construir el handler de eliminación.'
    );
  }

  return { deleteOrder, errorMapper: resolvedMapper };
};

export function deleteOrderHandler(
  deleteOrder: DeleteOrderPort
): RequestHandler;
export function deleteOrderHandler(
  deleteOrder: DeleteOrderPort,
  errorMapper: HttpErrorMapper
): RequestHandler;
export function deleteOrderHandler(
  dependencies: DeleteOrderHandlerDependencies
): RequestHandler;
export function deleteOrderHandler(
  deleteOrderOrDependencies: DeleteOrderPort | DeleteOrderHandlerDependencies,
  errorMapper?: HttpErrorMapper
): RequestHandler {
  const dependencies = resolveDependencies(
    deleteOrderOrDependencies,
    errorMapper
  );

  return async (req: Request, res: Response): Promise<void> => {
    try {
      const orderId = req.params.orderId?.trim();

      if (!orderId) {
        throw new OrderValidationError(
          'El identificador de la orden es obligatorio para eliminarla.',
          ['orderId no puede estar vacío']
        );
      }

      await dependencies.deleteOrder.execute(orderId);
      res.status(204).send();
    } catch (error: unknown) {
      const mappedError = resolveHttpError(dependencies.errorMapper, error);
      res.status(mappedError.statusCode).json(mappedError.body);
    }
  };
}

export default deleteOrderHandler;