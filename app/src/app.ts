import express, {
  type Express,
  type NextFunction,
  type Request,
  type RequestHandler,
  type Response
} from 'express';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import {
  OrderAlreadyExistsError,
  OrderError,
  OrderNotFoundError,
  OrderPersistenceError,
  OrderValidationError
} from './domain/order.errors';
import type {
  CreateOrderInput,
  HealthResponse,
  Order,
  OrderItem,
  UpdateOrderInput
} from './domain/order.model';
import type { OrderRepository } from './domain/order.repository';
import type { CreateOrderUseCase } from './application/create-order/create-order.port';
import type { GetOrderUseCase } from './application/get-order/get-order.port';
import type { UpdateOrderUseCase } from './application/update-order/update-order.port';
import type { DeleteOrderUseCase } from './application/delete-order/delete-order.port';
import { DynamoOrderRepository } from './infrastructure/dynamodb/dynamo-order.repository';
import { loadConfig, type AppConfig } from './infrastructure/config/app.config';
import type {
  HttpErrorMapper,
  HttpErrorMapping
} from './interfaces/http/http-error-mapper.port';
import {
  registerOrderRoutes,
  type OrderRoutesDependencies
} from './interfaces/http/order.routes';

/**
 * Composición de la aplicación: casos de uso, adaptadores HTTP y repositorio DynamoDB.
 * La lógica de persistencia vive en el adaptador; este archivo solo conecta piezas.
 */
class CreateOrder implements CreateOrderUseCase {
  constructor(private readonly orders: OrderRepository) {}

  async execute(input: CreateOrderInput): Promise<Order> {
    const validInput = validateCreateInput(input);
    const now = new Date().toISOString();
    const order: Order = {
      orderId: validInput.orderId,
      customerId: validInput.customerId,
      status: 'CREATED',
      createdAt: now,
      updatedAt: now,
      items: validInput.items,
      total: validInput.total,
      ...(validInput.shippingAddress !== undefined
        ? { shippingAddress: validInput.shippingAddress }
        : {})
    };

    await this.orders.create(order);
    return order;
  }
}

class GetOrder implements GetOrderUseCase {
  constructor(private readonly orders: OrderRepository) {}

  async execute(orderId: string): Promise<Order> {
    const validOrderId = requiredText(orderId, 'orderId');
    const order = await this.orders.findById(validOrderId);

    if (order === null) {
      throw new OrderNotFoundError(validOrderId);
    }
    return order;
  }
}

class UpdateOrder implements UpdateOrderUseCase {
  constructor(private readonly orders: OrderRepository) {}

  async execute(orderId: string, input: UpdateOrderInput): Promise<Order> {
    const validOrderId = requiredText(orderId, 'orderId');
    const changes = validateUpdateInput(input);
    return this.orders.update(validOrderId, changes);
  }
}

class DeleteOrder implements DeleteOrderUseCase {
  constructor(private readonly orders: OrderRepository) {}

  async execute(orderId: string): Promise<void> {
    const validOrderId = requiredText(orderId, 'orderId');
    await this.orders.delete(validOrderId);
  }
}

class ApplicationHttpErrorMapper implements HttpErrorMapper {
  map(error: unknown): HttpErrorMapping {
    if (error instanceof OrderValidationError) {
      return {
        status: 400,
        body: { code: error.code, message: error.message }
      };
    }

    if (error instanceof OrderAlreadyExistsError) {
      return {
        status: 409,
        body: { code: error.code, message: error.message }
      };
    }

    if (error instanceof OrderNotFoundError) {
      return {
        status: 404,
        body: { code: error.code, message: error.message }
      };
    }

    if (error instanceof OrderPersistenceError) {
      return {
        status: 500,
        body: { code: error.code, message: 'Internal server error' }
      };
    }

    if (error instanceof OrderError) {
      return {
        status: 500,
        body: { code: error.code, message: 'Internal server error' }
      };
    }

    if (isMalformedJsonError(error)) {
      return {
        status: 400,
        body: {
          code: 'INVALID_JSON',
          message: 'The request body contains invalid JSON.'
        }
      };
    }

    return {
      status: 500,
      body: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error'
      }
    };
  }
}

function validationError(message: string, detail: string): OrderValidationError {
  return new OrderValidationError(message, [detail]);
}

function requiredText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw validationError('The order request is invalid.', `${field} is required.`);
  }
  return value.trim();
}

function positiveNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw validationError(
      'The order request is invalid.',
      `${field} must be a finite positive number.`
    );
  }
  return value;
}

function optionalAddress(value: unknown): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'string') {
    throw validationError(
      'The order request is invalid.',
      'shippingAddress must be a string when provided.'
    );
  }
  return value.trim();
}

function normalizeItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw validationError(
      'The order request is invalid.',
      'items must contain at least one order item.'
    );
  }

  return value.map((entry: unknown, index: number): OrderItem => {
    if (entry === null || typeof entry !== 'object') {
      throw validationError(
        'The order request is invalid.',
        `items[${index}] must be an object.`
      );
    }

    const candidate = entry as Record<string, unknown>;
    const productId = requiredText(candidate.productId, `items[${index}].productId`);
    const quantity = candidate.quantity;
    const unitPrice = candidate.unitPrice;

    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity <= 0) {
      throw validationError(
        'The order request is invalid.',
        `items[${index}].quantity must be a positive integer.`
      );
    }

    if (typeof unitPrice !== 'number' || !Number.isFinite(unitPrice) || unitPrice <= 0) {
      throw validationError(
        'The order request is invalid.',
        `items[${index}].unitPrice must be a finite positive number.`
      );
    }

    return { productId, quantity, unitPrice };
  });
}

function validateCreateInput(input: CreateOrderInput): CreateOrderInput {
  if (input === null || typeof input !== 'object') {
    throw validationError('The order request is invalid.', 'A request body is required.');
  }

  const normalized: CreateOrderInput = {
    orderId: requiredText(input.orderId, 'orderId'),
    customerId: requiredText(input.customerId, 'customerId'),
    items: normalizeItems(input.items),
    total: positiveNumber(input.total, 'total')
  };
  const shippingAddress = optionalAddress(input.shippingAddress);

  if (shippingAddress !== undefined) {
    normalized.shippingAddress = shippingAddress;
  }
  return normalized;
}

function validateUpdateInput(input: UpdateOrderInput): UpdateOrderInput {
  if (input === null || typeof input !== 'object') {
    throw validationError('The order request is invalid.', 'A request body is required.');
  }

  const changes: UpdateOrderInput = {};
  let hasChanges = false;

  if (input.items !== undefined) {
    changes.items = normalizeItems(input.items);
    hasChanges = true;
  }

  if (input.total !== undefined) {
    changes.total = positiveNumber(input.total, 'total');
    hasChanges = true;
  }

  if (input.shippingAddress !== undefined) {
    changes.shippingAddress = optionalAddress(input.shippingAddress);
    hasChanges = true;
  }

  if (!hasChanges) {
    throw validationError(
      'The order request is invalid.',
      'At least one of items, total or shippingAddress must be provided.'
    );
  }

  return changes;
}

function isMalformedJsonError(error: unknown): boolean {
  if (!(error instanceof SyntaxError)) {
    return false;
  }
  const candidate = error as SyntaxError & { status?: unknown };
  return candidate.status === 400 || 'body' in candidate;
}

function isRouter(value: unknown): value is RequestHandler {
  return typeof value === 'function' && 'handle' in value && 'stack' in value;
}

function isMounted(app: Express, router: RequestHandler): boolean {
  const candidate = app as unknown as {
    _router?: { stack?: Array<{ handle?: unknown }> };
  };
  return candidate._router?.stack?.some((layer) => layer.handle === router) ?? false;
}

function mountOrderRoutes(app: Express, dependencies: OrderRoutesDependencies): void {
  const register = registerOrderRoutes as unknown as (...args: unknown[]) => unknown;
  const result = register.length === 1
    ? register(dependencies)
    : register(app, dependencies);

  if (isRouter(result) && !isMounted(app, result)) {
    app.use(result);
  }
}

export function createApp(config: AppConfig = loadConfig()): Express {
  const app = express();
  const errorMapper: HttpErrorMapper = new ApplicationHttpErrorMapper();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_request: Request, response: Response): void => {
    const body: HealthResponse = { status: 'ok' };
    response.status(200).json(body);
  });

  const dynamoClient = new DynamoDBClient({
    region: config.awsRegion,
    ...(config.dynamoDbEndpoint !== undefined
      ? { endpoint: config.dynamoDbEndpoint }
      : {})
  });
  const documentClient = DynamoDBDocumentClient.from(dynamoClient, {
    marshallOptions: { removeUndefinedValues: true }
  });
  const orders: OrderRepository = new DynamoOrderRepository(documentClient, config);

  const dependencies: OrderRoutesDependencies = {
    createOrder: new CreateOrder(orders),
    getOrder: new GetOrder(orders),
    updateOrder: new UpdateOrder(orders),
    deleteOrder: new DeleteOrder(orders),
    errorMapper
  };

  mountOrderRoutes(app, dependencies);

  app.use((request: Request, response: Response): void => {
    response.status(404).json({
      code: 'ROUTE_NOT_FOUND',
      message: `Route ${request.method} ${request.originalUrl} was not found.`
    });
  });

  app.use(
    (
      error: unknown,
      _request: Request,
      response: Response,
      next: NextFunction
    ): void => {
      if (response.headersSent) {
        next(error);
        return;
      }
      const mapped = errorMapper.map(error);
      response.status(mapped.status).json(mapped.body);
    }
  );

  return app;
}

export default createApp;