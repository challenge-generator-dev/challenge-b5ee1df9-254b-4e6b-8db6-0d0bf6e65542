import type { CreateOrderInput, Order } from '../../domain/order.model';

/**
 * Puerto de entrada del caso de uso de creación de pedidos.
 *
 * El adaptador HTTP valida la forma del request, traduce el cuerpo a
 * CreateOrderInput y delega aquí la regla de negocio. La implementación debe
 * comprobar que el identificador no esté registrado, normalizar las fechas de
 * creación y actualización, y dejar el pedido en su estado inicial.
 */
export interface CreateOrderUseCase {
  /**
   * Registra un pedido nuevo.
   *
   * @throws OrderValidationError cuando los items, las cantidades o el total
   * no cumplen las reglas del dominio.
   * @throws OrderAlreadyExistsError cuando orderId ya fue utilizado.
   */
  execute(input: CreateOrderInput): Promise<Order>;
}

/** Alias del puerto para mantener explícita la dirección de la dependencia. */
export type CreateOrderPort = CreateOrderUseCase;

/** Token de composición del caso de uso de creación. */
export const CREATE_ORDER_USE_CASE = Symbol('CREATE_ORDER_USE_CASE');