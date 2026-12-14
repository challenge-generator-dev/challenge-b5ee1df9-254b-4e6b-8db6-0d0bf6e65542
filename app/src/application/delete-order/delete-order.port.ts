/**
 * Puerto de entrada del caso de uso de eliminacion de ordenes.
 *
 * La capa HTTP depende de esta abstraccion para solicitar el borrado sin
 * conocer la implementacion de persistencia. El contrato representa una
 * operacion idempotente desde la perspectiva del recurso: si la orden no
 * existe, la capa de aplicacion traduce esa situacion al error de dominio
 * correspondiente antes de que el adaptador HTTP construya la respuesta.
 */
export interface DeleteOrderUseCase {
  execute(orderId: string): Promise<void>;
}

export type DeleteOrderPort = DeleteOrderUseCase;

export interface DeleteOrderCommand {
  readonly orderId: string;
}

export type DeleteOrderResult = void;

export const DELETE_ORDER_PORT = Symbol.for('DeleteOrderPort');