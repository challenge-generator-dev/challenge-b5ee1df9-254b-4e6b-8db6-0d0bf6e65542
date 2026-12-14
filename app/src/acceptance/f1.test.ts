import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';

import { OrderAlreadyExistsError, OrderNotFoundError } from '../domain/order.errors';
import { Order } from '../domain/order.model';
import { DynamoOrderRepository } from '../infrastructure/dynamodb/dynamo-order.repository';

type DynamoItem = Record<string, unknown>;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

class InMemoryDocumentClientDouble {
  private readonly items = new Map<string, DynamoItem>();

  readonly send = jest.fn(async (command: unknown): Promise<unknown> => {
    if (command instanceof PutCommand) {
      return this.put(command.input as { Item?: DynamoItem });
    }
    if (command instanceof GetCommand) {
      return this.get(command.input as { Key: { orderId: string } });
    }
    if (command instanceof UpdateCommand) {
      return this.update(
        command.input as {
          Key: { orderId: string };
          ExpressionAttributeNames?: Record<string, string>;
          ExpressionAttributeValues?: Record<string, unknown>;
        },
      );
    }
    if (command instanceof DeleteCommand) {
      return this.delete(command.input as { Key: { orderId: string } });
    }
    throw new Error('Comando DynamoDB no soportado por el doble');
  });

  asClient(): DynamoDBDocumentClient {
    return this as unknown as DynamoDBDocumentClient;
  }

  private put(input: { Item?: DynamoItem }): Record<string, never> {
    const item = input.Item;
    if (!item || typeof item.orderId !== 'string') {
      throw new Error('PutCommand sin orderId');
    }
    if (this.items.has(item.orderId)) {
      this.conditionalFailure();
    }
    this.items.set(item.orderId, clone(item));
    return {};
  }

  private get(input: { Key: { orderId: string } }): { Item?: DynamoItem } {
    const item = this.items.get(input.Key.orderId);
    return item ? { Item: clone(item) } : {};
  }

  private update(input: {
    Key: { orderId: string };
    ExpressionAttributeNames?: Record<string, string>;
    ExpressionAttributeValues?: Record<string, unknown>;
  }): { Attributes: DynamoItem } {
    const current = this.items.get(input.Key.orderId);
    if (!current) {
      this.conditionalFailure();
    }

    const updated = clone(current);
    const names = input.ExpressionAttributeNames ?? {};
    const values = input.ExpressionAttributeValues ?? {};

    for (const [nameToken, attributeName] of Object.entries(names)) {
      const valueToken = nameToken.replace(/^#/, ':');
      if (Object.prototype.hasOwnProperty.call(values, valueToken)) {
        updated[attributeName] = clone(values[valueToken]);
      }
    }

    this.items.set(input.Key.orderId, updated);
    return { Attributes: clone(updated) };
  }

  private delete(input: { Key: { orderId: string } }): Record<string, never> {
    if (!this.items.delete(input.Key.orderId)) {
      this.conditionalFailure();
    }
    return {};
  }

  private conditionalFailure(): never {
    throw new ConditionalCheckFailedException({
      message: 'The conditional request failed',
      $metadata: {},
    });
  }
}

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'order-001',
    customerId: 'customer-42',
    status: 'CREATED',
    createdAt: '2025-01-10T10:00:00.000Z',
    updatedAt: '2025-01-10T10:00:00.000Z',
    items: [
      { productId: 'product-1', quantity: 2, unitPrice: 12.5 },
      { productId: 'product-2', quantity: 1, unitPrice: 30 },
    ],
    total: 55,
    shippingAddress: 'Calle 123, Bogota',
    ...overrides,
  };
}

function buildRepository(double: InMemoryDocumentClientDouble): DynamoOrderRepository {
  return new DynamoOrderRepository(double.asClient(), 'orders-test');
}

function sentCommands(double: InMemoryDocumentClientDouble): unknown[] {
  return double.send.mock.calls.map((call) => call[0] as unknown);
}

describe('DynamoOrderRepository', () => {
  it('Persiste y recupera una orden sin perder datos', async () => {
    const double = new InMemoryDocumentClientDouble();
    const repository = buildRepository(double);
    const order = buildOrder();

    await repository.put(order);
    const recovered = await repository.get(order.orderId);

    expect(recovered).toEqual(order);

    const putCommand = sentCommands(double).find(
      (command): command is PutCommand => command instanceof PutCommand,
    );
    expect(putCommand?.input).toMatchObject({
      TableName: 'orders-test',
      ConditionExpression: 'attribute_not_exists(orderId)',
      Key: undefined,
    });
  });

  it('Rechaza una creación duplicada de forma condicional', async () => {
    const double = new InMemoryDocumentClientDouble();
    const repository = buildRepository(double);
    const original = buildOrder();
    await repository.put(original);

    await expect(
      repository.put(buildOrder({ total: 999, status: 'DUPLICATE_ATTEMPT' })),
    ).rejects.toBeInstanceOf(OrderAlreadyExistsError);

    expect(await repository.get(original.orderId)).toEqual(original);

    const putCommands = sentCommands(double).filter(
      (command): command is PutCommand => command instanceof PutCommand,
    );
    expect(putCommands).toHaveLength(2);
    expect(putCommands[1].input.ConditionExpression).toBe('attribute_not_exists(orderId)');
  });

  it('No crea una orden durante una actualización', async () => {
    const double = new InMemoryDocumentClientDouble();
    const repository = buildRepository(double);

    await expect(
      repository.update('order-missing', { total: 80 }),
    ).rejects.toBeInstanceOf(OrderNotFoundError);

    expect(await repository.get('order-missing')).toBeNull();

    const updateCommand = sentCommands(double).find(
      (command): command is UpdateCommand => command instanceof UpdateCommand,
    );
    expect(updateCommand?.input.ConditionExpression).toBe('attribute_exists(orderId)');
    expect(updateCommand?.input.ReturnValues).toBe('ALL_NEW');
  });

  it('Elimina una orden existente', async () => {
    const double = new InMemoryDocumentClientDouble();
    const repository = buildRepository(double);
    const order = buildOrder();
    await repository.put(order);

    await repository.delete(order.orderId);

    expect(await repository.get(order.orderId)).toBeNull();

    const deleteCommand = sentCommands(double).find(
      (command): command is DeleteCommand => command instanceof DeleteCommand,
    );
    expect(deleteCommand?.input).toMatchObject({
      TableName: 'orders-test',
      Key: { orderId: order.orderId },
      ConditionExpression: 'attribute_exists(orderId)',
    });
  });

  it('Señala el borrado de una orden inexistente', async () => {
    const double = new InMemoryDocumentClientDouble();
    const repository = buildRepository(double);

    await expect(repository.delete('order-missing')).rejects.toBeInstanceOf(
      OrderNotFoundError,
    );
    expect(await repository.get('order-missing')).toBeNull();
  });

  it('Actualiza solo los campos provistos y devuelve el estado persistido', async () => {
    const double = new InMemoryDocumentClientDouble();
    const repository = buildRepository(double);
    const order = buildOrder();
    await repository.put(order);

    const updated = await repository.update(order.orderId, {
      items: [{ productId: 'product-3', quantity: 3, unitPrice: 10 }],
      total: 30,
      shippingAddress: 'Carrera 45, Medellin',
    });

    expect(updated.orderId).toBe(order.orderId);
    expect(updated.customerId).toBe(order.customerId);
    expect(updated.createdAt).toBe(order.createdAt);
    expect(updated.items).toEqual([
      { productId: 'product-3', quantity: 3, unitPrice: 10 },
    ]);
    expect(updated.total).toBe(30);
    expect(updated.shippingAddress).toBe('Carrera 45, Medellin');
    expect(updated.updatedAt).not.toBe(order.updatedAt);
    expect(await repository.get(order.orderId)).toEqual(updated);

    const updateCommand = sentCommands(double).find(
      (command): command is UpdateCommand => command instanceof UpdateCommand,
    );
    expect(updateCommand?.input.UpdateExpression).toContain('#items = :items');
    expect(updateCommand?.input.UpdateExpression).toContain('#total = :total');
    expect(updateCommand?.input.UpdateExpression).toContain(
      '#shippingAddress = :shippingAddress',
    );
    expect(updateCommand?.input.UpdateExpression).toContain('#updatedAt = :updatedAt');
    expect(updateCommand?.input.UpdateExpression).not.toContain('customerId');
    expect(updateCommand?.input.UpdateExpression).not.toContain('createdAt');
  });
});