// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';

import type { AppConfig } from '../config/app.config';
import {
  OrderAlreadyExistsError,
  OrderNotFoundError,
  OrderPersistenceError,
} from '../../domain/order.errors';
import { Order, OrderItem, UpdateOrderInput } from '../../domain/order.model';
import { OrderRepository } from '../../domain/order.repository';

export type OrderChanges = UpdateOrderInput;

const DEFAULT_TABLE_NAME = 'orders';

function resolveTableName(source: string | AppConfig): string {
  throw new Error('TODO(reto): resolveTableName');
}

export class DynamoOrderRepository implements OrderRepository {
  private readonly tableName: string;

  constructor(
    private readonly client: DynamoDBDocumentClient,
    tableNameOrConfig: string | AppConfig = process.env.DYNAMODB_TABLE_NAME ?? DEFAULT_TABLE_NAME,
  ) {
    this.tableName = resolveTableName(tableNameOrConfig);
  }

  async create(order: Order): Promise<void> {
    throw new Error('TODO(reto): create');
  }

  async findById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findById');
  }

  async put(order: Order): Promise<void> {
    throw new Error('TODO(reto): put');
  }

  async get(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): get');
  }

  async update(orderId: string, changes: OrderChanges): Promise<Order> {
    throw new Error('TODO(reto): update');
  }

  async delete(orderId: string): Promise<void> {
    throw new Error('TODO(reto): delete');
  }

  private toItem(order: Order): Record<string, unknown> {
    throw new Error('TODO(reto): toItem');
  }

  private toItemValue(item: OrderItem): Record<string, unknown> {
    throw new Error('TODO(reto): toItemValue');
  }

  private toDomain(item: Record<string, unknown>): Order {
    throw new Error('TODO(reto): toDomain');
  }

  private isConditionalCheckFailed(error: unknown): boolean {
    throw new Error('TODO(reto): isConditionalCheckFailed');
  }
}