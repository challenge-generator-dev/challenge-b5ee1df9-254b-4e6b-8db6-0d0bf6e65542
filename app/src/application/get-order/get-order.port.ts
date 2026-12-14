import type { Order } from '../../domain/order.model';

/**
 * Puerto de entrada para consultar un pedido por su identificador.
 *
 * La lectura no expone detalles de la tabla: recibe el identificador de
 * negocio y devuelve el pedido completo ya reconstruido en tipos de dominio.
 * Si el repositorio devuelve null, la implementación debe cortar el flujo con
 * un error de dominio en lugar de responder un pedido vacío.
 */
export interface GetOrderUseCase {
  /**
   * Busca un pedido existente.
   *
   * @throws OrderNotFoundError cuando no existe un pedido con ese orderId.
   */
  execute(orderId: string): Promise<Order>;
}

/** Alias del puerto para expresar la dependencia desde los adaptadores. */
export type GetOrderPort = GetOrderUseCase;

/** Token de composición del caso de uso de consulta. */
export const GET_ORDER_USE_CASE = Symbol('GET_ORDER_USE_CASE');