import { config as loadDotenv } from 'dotenv';

export const DEFAULT_AWS_REGION = 'us-east-1';
export const DEFAULT_TABLE_NAME = 'orders';
export const DEFAULT_PORT = 3000;

export interface DynamoDbConfig {
  readonly region: string;
  readonly tableName: string;
  readonly endpoint?: string;
}

export interface AppConfig {
  readonly port: number;
  readonly awsRegion: string;
  readonly dynamoDbTableName: string;
  readonly dynamoDbEndpoint?: string;
  readonly [key: string]: any;
}

/**
 * Configuración de la aplicación. Solo lee y valida variables de entorno no secretas;
 * la resolución del nombre de tabla pertenece al adaptador de DynamoDB.
 */
export class AppConfigValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AppConfigValidationError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

let dotenvLoaded = false;
let cachedConfig: AppConfig | undefined;

function loadEnvironmentFile(): void {
  if (dotenvLoaded) {
    return;
  }

  dotenvLoaded = true;
  loadDotenv({ override: false });
}

function readValue(
  environment: NodeJS.ProcessEnv,
  key: string,
  fallback: string,
): string {
  const value = environment[key]?.trim();
  return value ? value : fallback;
}

function readPort(environment: NodeJS.ProcessEnv): number {
  const rawPort = readValue(environment, 'PORT', String(DEFAULT_PORT));
  const port = Number(rawPort);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new AppConfigValidationError(
      `PORT debe ser un número entero entre 1 y 65535; se recibió "${rawPort}".`,
    );
  }

  return port;
}

function readTableName(environment: NodeJS.ProcessEnv): string {
  const tableName = readValue(
    environment,
    'DYNAMODB_TABLE_NAME',
    DEFAULT_TABLE_NAME,
  );

  if (!/^[a-zA-Z0-9_.-]{3,255}$/.test(tableName)) {
    throw new AppConfigValidationError(
      'DYNAMODB_TABLE_NAME debe tener entre 3 y 255 caracteres y solo puede contener letras, números, puntos, guiones y guiones bajos.',
    );
  }

  return tableName;
}

function readEndpoint(environment: NodeJS.ProcessEnv): string | undefined {
  const endpoint = environment.DYNAMODB_ENDPOINT?.trim();

  if (!endpoint) {
    return undefined;
  }

  let parsedEndpoint: URL;

  try {
    parsedEndpoint = new URL(endpoint);
  } catch {
    throw new AppConfigValidationError(
      'DYNAMODB_ENDPOINT debe ser una URL absoluta, por ejemplo http://localhost:8000.',
    );
  }

  if (
    parsedEndpoint.protocol !== 'http:' &&
    parsedEndpoint.protocol !== 'https:'
  ) {
    throw new AppConfigValidationError(
      'DYNAMODB_ENDPOINT solo admite los protocolos http y https.',
    );
  }

  return endpoint.replace(/\/+$/, '');
}

export function loadAppConfig(
  environment: NodeJS.ProcessEnv = process.env,
): AppConfig {
  loadEnvironmentFile();

  const port = readPort(environment);
  const awsRegion = readValue(
    environment,
    'AWS_REGION',
    DEFAULT_AWS_REGION,
  );
  const dynamoDbTableName = readTableName(environment);
  const dynamoDbEndpoint = readEndpoint(environment);

  const dynamoDb: DynamoDbConfig = {
    region: awsRegion,
    tableName: dynamoDbTableName,
    ...(dynamoDbEndpoint ? { endpoint: dynamoDbEndpoint } : {}),
  };

  return {
    port,
    awsRegion,
    dynamoDbTableName,
    ...(dynamoDbEndpoint ? { dynamoDbEndpoint } : {}),
    region: awsRegion,
    tableName: dynamoDbTableName,
    endpoint: dynamoDbEndpoint,
    dynamoDb,
    dynamodb: dynamoDb,
  };
}

export function getAppConfig(): AppConfig {
  if (!cachedConfig) {
    cachedConfig = loadAppConfig();
  }

  return cachedConfig;
}

export function resetAppConfigCache(): void {
  cachedConfig = undefined;
}

export const loadConfig = loadAppConfig;
export const getConfig = getAppConfig;

export default getAppConfig;