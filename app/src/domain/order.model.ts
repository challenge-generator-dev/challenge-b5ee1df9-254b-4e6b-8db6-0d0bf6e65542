/**
 * Modelo de dominio de pedidos y tipos de contrato compartidos por los
 * adaptadores de entrada y de salida.
 *
 * El núcleo no conoce Express, DynamoDB ni ningún SDK: cada adaptador traduce
 * su representación externa a estos tipos antes de invocar un caso de uso.
 */

/** Producto incluido en un pedido. */
export interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

/** Estado del ciclo de vida de un pedido. Se mantiene abierto para que el
 * adaptador de persistencia pueda leer estados históricos sin romper el
 * contrato; los casos de uso deben usar las constantes conocidas. */
export type OrderStatus = string;

export const ORDER_STATUS_PENDING = 'PENDING';
export const ORDER_STATUS_CONFIRMED = 'CONFIRMED';
export const ORDER_STATUS_CANCELLED = 'CANCELLED';

/**
 * Pedido tal como lo maneja el dominio.
 *
 * Las fechas se expresan en ISO 8601 para que la representación sea idéntica
 * en la respuesta HTTP y en el item persistido. shippingAddress es opcional
 * porque no todos los pedidos requieren entrega física.
 */
export interface Order {
  orderId: string;
  customerId: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  total: number;
  shippingAddress?: string;
}

/** Datos necesarios para registrar un pedido nuevo. */
export interface CreateOrderInput {
  orderId: string;
  customerId: string;
  items: OrderItem[];
  total: number;
  shippingAddress?: string;
}

/**
 * Cambios admitidos sobre un pedido existente. Todos los campos son
 * opcionales: el caso de uso solo aplica los que lleguen informados.
 */
export interface UpdateOrderInput {
  items?: OrderItem[];
  total?: number;
  shippingAddress?: string;
}

/** Respuesta del endpoint de salud del servicio. */
export interface HealthResponse {
  status: string;
}

/** Cuerpo uniforme de error que expone la API HTTP. */
export interface ErrorResponse {
  code: string;
  message: string;
}

/** Alias de contrato usados por los adaptadores HTTP para nombrar los
 * payloads de entrada sin acoplar el núcleo al framework web. */
export type CreateOrderRequest = CreateOrderInput;
export type UpdateOrderRequest = UpdateOrderInput;
export type OrderResponse = Order;