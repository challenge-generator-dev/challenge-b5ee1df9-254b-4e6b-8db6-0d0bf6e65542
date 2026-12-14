import {
  Router,
  type Request,
  type RequestHandler,
  type Response,
} from 'express';

import type { CreateOrderPort } from '../../application/create-order/create-order.port';
import type { DeleteOrderPort } from '../../application/delete-order/delete-order.port';
import type { GetOrderPort } from '../../application/get-order/get-order.port';
import type { UpdateOrderPort } from '../../application/update-order/update-order.port';
import {
  OrderAlreadyExistsError,
  OrderNotFoundError,
  OrderValidationError,
} from '../../domain/order.errors';
import { createCreateOrderHandler } from './handlers/create-order.handler';
import { createGetOrderHandler } from './handlers/get-order.handler';
import { createUpdateOrderHandler } from './handlers/update-order.handler';
import type {
  HttpErrorMapper,
  HttpErrorMapping,
} from './http-error-mapper.port';

/**
 * Dependencias que la capa de composición entrega al adaptador HTTP.
 * Se aceptan los nombres habituales de cada puerto de caso de uso.
 */
export interface OrderRoutesDependencies {
  readonly createOrder?: CreateOrderPort;
  readonly getOrder?: GetOrderPort;
  readonly updateOrder?: UpdateOrderPort;
  readonly deleteOrder?: DeleteOrderPort;
  readonly errorMapper?: HttpErrorMapper;
  readonly [key: string]: unknown;
}

export type OrderRouterDependencies = OrderRoutesDependencies;
export type OrderHttpDependencies = OrderRoutesDependencies;

interface ResolvedOrderDependencies {
  readonly createOrder?: CreateOrderPort;
  readonly getOrder?: GetOrderPort;
  readonly updateOrder?: UpdateOrderPort;
  readonly deleteOrder?: DeleteOrderPort;
  readonly errorMapper?: HttpErrorMapper;
}

type UseCaseKey = 'createOrder' | 'getOrder' | 'updateOrder' | 'deleteOrder';

const USE_CASE_KEYS: readonly UseCaseKey[] = [
  'createOrder',
  'getOrder',
  'updateOrder',
  'deleteOrder',
];

const ERROR_MAPPER_KEYS = ['errorMapper', 'httpErrorMapper', 'mapper'] as const;

const INTERNAL_ERROR_MESSAGE = 'No fue posible procesar la solicitud.';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasExecute(value: unknown): value is Record<string, unknown> & {
  execute: (...params: unknown[]) => unknown;
} {
  return isRecord(value) && typeof value.execute === 'function';
}

function hasMap(value: unknown): value is HttpErrorMapper {
  return isRecord(value) && typeof value.map === 'function';
}

/** Busca un puerto por su nombre habitual o su variante con sufijo. */
function findNamed(source: Record<string, unknown>, key: string): unknown {
  return source[key] ?? source[`${key}Port`] ?? source[`${key}UseCase`];
}

/**
 * Resuelve dependencias por nombre o, si no existen, por posición.
 * El orden posicional es createOrder, getOrder, updateOrder, deleteOrder.
 */
function resolveDependencies(args: readonly unknown[]): ResolvedOrderDependencies {
  const candidates: unknown[] = args.flatMap((arg) =>
    Array.isArray(arg) ? [...arg] : [arg],
  );
  const sources = candidates.filter(isRecord);

  const named = (key: string): unknown => {
    for (const source of sources) {
      const value = findNamed(source, key);
      if (value !== undefined) {
        return value;
      }
    }
    return undefined;
  };

  const positionalUseCases = candidates.filter(hasExecute);
  const resolvedUseCases = USE_CASE_KEYS.map((key, index) => {
    const value = named(key) ?? positionalUseCases[index];
    return value as unknown;
  });

  let errorMapper: unknown;
  for (const key of ERROR_MAPPER_KEYS) {
    errorMapper = named(key);
    if (errorMapper !== undefined) {
      break;
    }
  }
  if (errorMapper === undefined) {
    errorMapper = candidates.find(
      (candidate) => hasMap(candidate) && !hasExecute(candidate),
    );
  }

  return {
    createOrder: resolvedUseCases[0] as CreateOrderPort | undefined,
    getOrder: resolvedUseCases[1] as GetOrderPort | undefined,
    updateOrder: resolvedUseCases[2] as UpdateOrderPort | undefined,
    deleteOrder: resolvedUseCases[3] as DeleteOrderPort | undefined,
    errorMapper: hasMap(errorMapper) ? errorMapper : undefined,
  };
}

/** Mapeador de respaldo cuando la composición no entrega uno propio. */
const defaultErrorMapper: HttpErrorMapper = {
  map(error: unknown): HttpErrorMapping {
    if (error instanceof OrderValidationError) {
      return { status: 400, body: { code: error.code, message: error.message } };
    }
    if (error instanceof OrderNotFoundError) {
      return { status: 404, body: { code: error.code, message: error.message } };
    }
    if (error instanceof OrderAlreadyExistsError) {
      return { status: 409, body: { code: error.code, message: error.message } };
    }
    return {
      status: 500,
      body: { code: 'INTERNAL_ERROR', message: INTERNAL_ERROR_MESSAGE },
    };
  },
};

/** Responde 500 cuando falta el caso de uso de esa ruta. */
function unavailableHandler(): RequestHandler {
  return (_request: Request, response: Response): void => {
    response.status(500).json({
      code: 'INTERNAL_ERROR',
      message: INTERNAL_ERROR_MESSAGE,
    });
  };
}

function createDeleteHandler(
  deleteOrder: DeleteOrderPort | undefined,
  errorMapper: HttpErrorMapper,
): RequestHandler {
  if (!deleteOrder) {
    return unavailableHandler();
  }

  return async (request: Request, response: Response): Promise<void> => {
    try {
      await deleteOrder.execute(String(request.params.orderId));
      response.status(204).send();
    } catch (error) {
      const mapped = errorMapper.map(error);
      response.status(mapped.status).json(mapped.body);
    }
  };
}

/**
 * Construye el adaptador HTTP de pedidos. Las rutas quedan en la raíz del
 * router para exponer exactamente /orders y /orders/:orderId.
 */
export function createOrderRouter(...args: unknown[]): Router {
  const dependencies = resolveDependencies(args);
  const errorMapper = dependencies.errorMapper ?? defaultErrorMapper;
  const router = Router();

  router.post(
    '/orders',
    dependencies.createOrder
      ? createCreateOrderHandler(dependencies.createOrder, errorMapper)
      : unavailableHandler(),
  );
  router.get(
    '/orders/:orderId',
    dependencies.getOrder
      ? createGetOrderHandler(dependencies.getOrder, errorMapper)
      : unavailableHandler(),
  );
  router.put(
    '/orders/:orderId',
    dependencies.updateOrder
      ? createUpdateOrderHandler(dependencies.updateOrder, errorMapper)
      : unavailableHandler(),
  );
  router.delete(
    '/orders/:orderId',
    createDeleteHandler(dependencies.deleteOrder, errorMapper),
  );

  return router;
}

export function registerOrderRoutes(
  target: { use(router: Router): unknown },
  ...args: unknown[]
): Router {
  const router = createOrderRouter(...args);
  target.use(router);
  return router;
}

export const createOrderRoutes = createOrderRouter;
export const buildOrderRouter = createOrderRouter;
export const buildOrderRoutes = createOrderRouter;
export const orderRoutes = createOrderRouter;
export const orderRouter = createOrderRouter;
export const setupOrderRoutes = registerOrderRoutes;
export const configureOrderRoutes = registerOrderRoutes;

export default createOrderRouter;