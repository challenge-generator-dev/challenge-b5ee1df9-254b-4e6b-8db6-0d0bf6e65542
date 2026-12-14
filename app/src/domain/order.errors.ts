/**
 * Jerarquía de errores del dominio y de la aplicación para el agregado de
 * pedidos. Los adaptadores traducen estos errores a respuestas HTTP; el
 * dominio nunca conoce códigos de estado ni frameworks web.
 */

/** Códigos estables que la API expone para que el cliente pueda reaccionar. */
export type OrderErrorCode =
  | 'ORDER_ALREADY_EXISTS'
  | 'ORDER_NOT_FOUND'
  | 'ORDER_VALIDATION_ERROR'
  | 'ORDER_PERSISTENCE_ERROR';

/** Base de todos los errores controlados del agregado. */
export class OrderError extends Error {
  public readonly code: OrderErrorCode;

  constructor(code: OrderErrorCode, message: string) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** Se lanza cuando la creación intenta usar un identificador ya registrado. */
export class OrderAlreadyExistsError extends OrderError {
  public readonly orderId: string;

  constructor(orderId: string) {
    super('ORDER_ALREADY_EXISTS', 'Order ' + orderId + ' already exists');
    this.orderId = orderId;
  }
}

/** Se lanza cuando una lectura, actualización o borrado no encuentra el pedido. */
export class OrderNotFoundError extends OrderError {
  public readonly orderId: string;

  constructor(orderId: string) {
    super('ORDER_NOT_FOUND', 'Order ' + orderId + ' was not found');
    this.orderId = orderId;
  }
}

/** Se lanza cuando los datos de entrada violan una regla de negocio. */
export class OrderValidationError extends OrderError {
  public readonly details: readonly string[];

  constructor(message: string, details: readonly string[] = []) {
    super('ORDER_VALIDATION_ERROR', message);
    this.details = [...details];
  }
}

/**
 * Se utiliza para envolver fallos de infraestructura que no representan una
 * regla de negocio. El adaptador HTTP debe responder con un mensaje genérico
 * y registrar el detalle en el log del servidor.
 */
export class OrderPersistenceError extends OrderError {
  public readonly persistenceCause?: unknown;

  constructor(message: string, persistenceCause?: unknown) {
    super('ORDER_PERSISTENCE_ERROR', message);
    this.persistenceCause = persistenceCause;
  }
}

/** Permite que los adaptadores distingan errores controlados de fallos
 * inesperados sin inspeccionar mensajes de texto. */
export function isOrderError(error: unknown): error is OrderError {
  return error instanceof OrderError;
}