import type { Order, UpdateOrderInput } from './order.model';

/**
 * Puerto de salida para la persistencia de pedidos.
 *
 * La implementación concreta vive en infraestructura y es la única capa que
 * conoce el SDK de DynamoDB. El caso de uso trabaja contra esta abstracción,
 * por lo que las pruebas pueden reemplazarla por un doble en memoria.
 *
 * Convención de errores: la creación debe traducir una escritura condicional
 * rechazada por identificador duplicado a OrderAlreadyExistsError; la
 * actualización y el borrado deben traducir la condición de existencia no
 * satisfecha a OrderNotFoundError. Los demás errores se propagan.
 */
export interface OrderRepository {
  /** Persiste un pedido nuevo y falla si su orderId ya existe. */
  create(order: Order): Promise<void>;

  /** Devuelve el pedido o null cuando no existe en la tabla. */
  findById(orderId: string): Promise<Order | null>;

  /**
   * Aplica los cambios informados sobre un pedido existente y devuelve su
   * estado actualizado. La implementación debe refrescar updatedAt.
   */
  update(orderId: string, changes: UpdateOrderInput): Promise<Order>;

  /** Elimina el pedido y falla cuando el identificador no existe. */
  delete(orderId: string): Promise<void>;
}

/** Alias semántico para expresar que el repositorio es un puerto de salida. */
export type OrderRepositoryPort = OrderRepository;

/** Token de composición para enlazar el puerto con su adaptador concreto. */
export const ORDER_REPOSITORY = Symbol('ORDER_REPOSITORY');