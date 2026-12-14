import {
  CreateOrderInput,
  ErrorResponse,
  HealthResponse,
  Order,
  OrderItem,
  UpdateOrderInput,
} from '../../domain/order.model';

export type CreateOrderRequest = CreateOrderInput;
export type UpdateOrderRequest = UpdateOrderInput;
export type OrderResponse = Order;
export type { ErrorResponse, HealthResponse, OrderItem };

export type OrderItemDto = OrderItem;
export type OrderResponseDto = Order;
export type ErrorResponseDto = ErrorResponse;
export type HealthResponseDto = HealthResponse;

/**
 * Contrato de entrada que los handlers usan como frontera al leer el cuerpo.
 * Es un tipo de transporte: el cuerpo real se valida en tiempo de ejecución.
 */
export type OrderRequestDto = Partial<CreateOrderInput> & Partial<UpdateOrderInput> & Record<string, unknown>;

export interface OrderIdParams {
  orderId: string;
  [key: string]: string;
}

export type OrderRouteParams = OrderIdParams;

export type EmptyRequestBody = Record<string, never>;
export type NoBody = EmptyRequestBody;
export type NoContentBody = undefined;

export interface CreateOrderHttpRequest {
  body: CreateOrderRequest;
}

export interface GetOrderHttpRequest {
  params: OrderIdParams;
}

export interface UpdateOrderHttpRequest {
  params: OrderIdParams;
  body: UpdateOrderRequest;
}

export interface DeleteOrderHttpRequest {
  params: OrderIdParams;
  body?: EmptyRequestBody;
}

export interface NoBodyHttpRequest {
  body?: EmptyRequestBody;
}

export interface NoContentHttpResponse {
  statusCode: 204;
  body?: NoContentBody;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPositiveFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function isOptionalAddress(value: unknown): value is string | undefined {
  return value === undefined || typeof value === 'string';
}

export function isOrderItem(value: unknown): value is OrderItem {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value.productId) &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0 &&
    isPositiveFiniteNumber(value.unitPrice)
  );
}

export function isCreateOrderRequest(value: unknown): value is CreateOrderRequest {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value.orderId) &&
    isNonEmptyString(value.customerId) &&
    Array.isArray(value.items) &&
    value.items.length > 0 &&
    value.items.every(isOrderItem) &&
    isPositiveFiniteNumber(value.total) &&
    isOptionalAddress(value.shippingAddress)
  );
}

export function isUpdateOrderRequest(value: unknown): value is UpdateOrderRequest {
  if (!isRecord(value)) {
    return false;
  }

  const hasItems = value.items !== undefined;
  const hasTotal = value.total !== undefined;
  const hasShippingAddress = value.shippingAddress !== undefined;

  if (!hasItems && !hasTotal && !hasShippingAddress) {
    return false;
  }

  return (
    (!hasItems ||
      (Array.isArray(value.items) &&
        value.items.length > 0 &&
        value.items.every(isOrderItem))) &&
    (!hasTotal || isPositiveFiniteNumber(value.total)) &&
    isOptionalAddress(value.shippingAddress)
  );
}

export function isOrderIdParams(value: unknown): value is OrderIdParams {
  return isRecord(value) && isNonEmptyString(value.orderId);
}

export function hasNoBody(value: unknown): value is EmptyRequestBody | undefined {
  return (
    value === undefined ||
    (isRecord(value) && Object.keys(value).length === 0)
  );
}

/** Alias de compatibilidad: el cuerpo de entrada de creación/actualización. */
export type OrderRequestDtoAlias = OrderRequestDto;
export type OrderRequestDtoName = OrderRequestDto;
export { OrderRequestDto as OrderRequestDtoType };