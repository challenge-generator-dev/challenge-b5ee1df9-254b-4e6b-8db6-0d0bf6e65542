import type { Order, UpdateOrderInput } from '../../domain/order.model';

/**
 * Puerto de entrada para actualizar los datos modificables de un pedido.
 *
 * Solo se admiten cambios en items, total y dirección de envío; el
 * identificador, el cliente y la fecha de creación permanecen inmutables. La
 * implementación debe validar los valores informados, refrescar updatedAt y
 * delegar la escritura condicional en el puerto de persistencia.
 */
export interface UpdateOrderUseCase {
  /**
   * Actualiza un pedido existente y devuelve su representación resultante.
   *
   * @throws OrderValidationError cuando los cambios no cumplen las reglas.
   * @throws OrderNotFoundError cuando el orderId no está registrado.
   */
  execute(orderId: string, input: UpdateOrderInput): Promise<Order>;
}

/** Alias del puerto para expresar la dependencia desde los adaptadores. */
export type UpdateOrderPort = UpdateOrderUseCase;

/** Token de composición del caso de uso de actualización. */
export const UPDATE_ORDER_USE_CASE = Symbol('UPDATE_ORDER_USE_CASE');