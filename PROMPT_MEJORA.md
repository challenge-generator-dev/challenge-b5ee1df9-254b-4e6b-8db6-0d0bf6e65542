# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `app/src/infrastructure/dynamodb/dynamo-order.repository.ts` — La pieza p2 (fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `app` | `app/` | practice, chapter | server | Node | Express, DynamoDB |
| `infra` | `infra/` | support | infra | Terraform (AWS) | Terraform |
| `infra-local` | (raiz) | support | infra | Compose local | DynamoDB |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate` — componente `infra` (support).
3. `cd app && npm install --no-audit --no-fund && npm run build` — componente `app` (practice, chapter).

### Contratos entre componentes

- `app` expone http (api: http://localhost:3000):
  - `GET /health`
  - `POST /orders`
  - `GET /orders/{orderId}`
  - `PUT /orders/{orderId}`
  - `DELETE /orders/{orderId}`

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `app/src/interfaces/http/handlers/create-order.handler.ts` — `Response.status`: Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/interfaces/http/handlers/get-order.handler.ts` — `Response.status`: Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/interfaces/http/handlers/update-order.handler.ts` — `Response.status`: Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/interfaces/http/handlers/delete-order.handler.ts` — `Response.status`: Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/interfaces/http/order.routes.ts` — `Response.status`: Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/app.ts` — `Response.status`: Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Backend, Especialidad Desarrollador, Tecnología Node, Advanced L2

### Brecha de conocimiento
CRUD de ordenes en DynamoDB expuesto por una API REST (corrida e2e c2-3)

### Misión / candidato
Persistir y consultar ordenes

### Reto
- Tema: CRUD de ordenes sobre DynamoDB
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de CRUD de ordenes en DynamoDB
- Tiempo estimado: 8 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración inicial y creación de ordenes — objetivo: Configurar el entorno de desarrollo y permitir la creación de nuevas ordenes. — entregable (NO resolver): Entorno de desarrollo configurado y endpoint REST para crear ordenes.
- Fase 2: Lectura y actualización de ordenes — objetivo: Implementar endpoints para leer y actualizar ordenes existentes. — entregable (NO resolver): Endpoints REST para leer y actualizar ordenes en DynamoDB.
- Fase 3: Eliminación de ordenes y decisiones de diseño — objetivo: Implementar un endpoint para eliminar ordenes y tomar decisiones de diseño informadas. — entregable (NO resolver): Endpoint REST de eliminación y registro breve de decisiones de diseño sustentado en las pruebas de DeleteOrderService y deleteOrderHandler.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: app/package.json ===
{
  "name": "reto-express",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@aws-sdk/client-dynamodb": "3.1190.0",
    "@aws-sdk/lib-dynamodb": "3.1190.0",
    "@types/supertest": "7.2.1",
    "dotenv": "18.0.10",
    "express": "4.22.3"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: app/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.test.ts",
    "src/**/*.spec.ts"
  ]
}

// === ARCHIVO: app/src/domain/order.model.ts ===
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

// === ARCHIVO: app/src/domain/order.errors.ts ===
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

// === ARCHIVO: app/src/domain/order.repository.ts ===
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

// === ARCHIVO: app/src/application/create-order/create-order.port.ts ===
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

// === ARCHIVO: app/src/application/get-order/get-order.port.ts ===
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

// === ARCHIVO: app/src/application/update-order/update-order.port.ts ===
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

// === ARCHIVO: app/src/infrastructure/dynamodb/dynamo-order.repository.ts ===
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

// === ARCHIVO: app/src/acceptance/f1.test.ts ===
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

// === ARCHIVO: app/src/application/delete-order/delete-order.port.ts ===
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

// === ARCHIVO: app/src/interfaces/http/order.http.dto.ts ===
import {
  CreateOrderInput,
  ErrorResponse,
  HealthResponse,
  Order,
  OrderItem,
  UpdateOrderInput,
} from '../../domain/order.model';

export type CreateOrderRequest = CreateOrderInput;
export type UpdateOrderRequest = UpdateOrderInput;
export type OrderResponse = Order;
export type { ErrorResponse, HealthResponse, OrderItem };

export type OrderItemDto = OrderItem;
export type OrderResponseDto = Order;
export type ErrorResponseDto = ErrorResponse;
export type HealthResponseDto = HealthResponse;

/**
 * Contrato de entrada que los handlers usan como frontera al leer el cuerpo.
 * Es un tipo de transporte: el cuerpo real se valida en tiempo de ejecución.
 */
export type OrderRequestDto = Partial<CreateOrderInput> & Partial<UpdateOrderInput> & Record<string, unknown>;

export interface OrderIdParams {
  orderId: string;
  [key: string]: string;
}

export type OrderRouteParams = OrderIdParams;

export type EmptyRequestBody = Record<string, never>;
export type NoBody = EmptyRequestBody;
export type NoContentBody = undefined;

export interface CreateOrderHttpRequest {
  body: CreateOrderRequest;
}

export interface GetOrderHttpRequest {
  params: OrderIdParams;
}

export interface UpdateOrderHttpRequest {
  params: OrderIdParams;
  body: UpdateOrderRequest;
}

export interface DeleteOrderHttpRequest {
  params: OrderIdParams;
  body?: EmptyRequestBody;
}

export interface NoBodyHttpRequest {
  body?: EmptyRequestBody;
}

export interface NoContentHttpResponse {
  statusCode: 204;
  body?: NoContentBody;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPositiveFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function isOptionalAddress(value: unknown): value is string | undefined {
  return value === undefined || typeof value === 'string';
}

export function isOrderItem(value: unknown): value is OrderItem {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value.productId) &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0 &&
    isPositiveFiniteNumber(value.unitPrice)
  );
}

export function isCreateOrderRequest(value: unknown): value is CreateOrderRequest {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value.orderId) &&
    isNonEmptyString(value.customerId) &&
    Array.isArray(value.items) &&
    value.items.length > 0 &&
    value.items.every(isOrderItem) &&
    isPositiveFiniteNumber(value.total) &&
    isOptionalAddress(value.shippingAddress)
  );
}

export function isUpdateOrderRequest(value: unknown): value is UpdateOrderRequest {
  if (!isRecord(value)) {
    return false;
  }

  const hasItems = value.items !== undefined;
  const hasTotal = value.total !== undefined;
  const hasShippingAddress = value.shippingAddress !== undefined;

  if (!hasItems && !hasTotal && !hasShippingAddress) {
    return false;
  }

  return (
    (!hasItems ||
      (Array.isArray(value.items) &&
        value.items.length > 0 &&
        value.items.every(isOrderItem))) &&
    (!hasTotal || isPositiveFiniteNumber(value.total)) &&
    isOptionalAddress(value.shippingAddress)
  );
}

export function isOrderIdParams(value: unknown): value is OrderIdParams {
  return isRecord(value) && isNonEmptyString(value.orderId);
}

export function hasNoBody(value: unknown): value is EmptyRequestBody | undefined {
  return (
    value === undefined ||
    (isRecord(value) && Object.keys(value).length === 0)
  );
}

/** Alias de compatibilidad: el cuerpo de entrada de creación/actualización. */
export type OrderRequestDtoAlias = OrderRequestDto;
export type OrderRequestDtoName = OrderRequestDto;
export { OrderRequestDto as OrderRequestDtoType };

// === ARCHIVO: app/src/interfaces/http/http-error-mapper.port.ts ===
import { OrderError } from '../../domain/order.errors';
import { ErrorResponse } from '../../domain/order.model';

export type { ErrorResponse };

/**
 * Resultado neutral que un adaptador HTTP puede convertir en una respuesta
 * Express. El cuerpo conserva el contrato publico de errores del dominio y
 * evita exponer trazas, detalles del SDK o informacion de infraestructura.
 */
export interface HttpErrorMapping {
  status: number;
  body: ErrorResponse;
}

export type HttpErrorResponse = HttpErrorMapping;

/**
 * Puerto de salida para traducir errores conocidos y desconocidos a una
 * respuesta HTTP segura. La implementacion decide el estado concreto; los
 * handlers solo delegan y no duplican reglas de clasificacion de errores.
 */
export interface HttpErrorMapper {
  map(error: unknown): HttpErrorMapping;
}

export type HttpErrorMapperPort = HttpErrorMapper;

export const GENERIC_HTTP_ERROR_MESSAGE =
  'The request could not be processed.';

export function isOrderDomainError(error: unknown): error is OrderError {
  return error instanceof OrderError;
}

// === ARCHIVO: app/src/interfaces/http/handlers/create-order.handler.ts ===
import type { Request, Response } from 'express';

import type { CreateOrderPort } from '../../../application/create-order/create-order.port';
import { OrderError, OrderValidationError } from '../../../domain/order.errors';
import type {
  CreateOrderInput,
  ErrorResponse,
  OrderItem,
} from '../../../domain/order.model';
import type { HttpErrorMapper } from '../http-error-mapper.port';
import type { OrderRequestDto } from '../order.http.dto';

/** Resultado ya normalizado que el handler necesita para responder. */
interface MappedHttpError {
  status: number;
  body: ErrorResponse;
}

const GENERIC_ERROR_BODY: ErrorResponse = {
  code: 'INTERNAL_ERROR',
  message: 'Ocurrió un error interno al procesar la orden.',
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** Valida la lista de productos sin depender de los tipos de Express. */
function parseItems(raw: unknown, errors: string[]): OrderItem[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) {
    errors.push('items debe ser una lista con al menos un producto.');
    return undefined;
  }

  const items: OrderItem[] = [];
  raw.forEach((entry: unknown, index: number) => {
    if (typeof entry !== 'object' || entry === null) {
      errors.push(`items[${index}] debe ser un objeto.`);
      return;
    }
    const candidate = entry as Record<string, unknown>;
    const productId = candidate.productId;
    const quantity = candidate.quantity;
    const unitPrice = candidate.unitPrice;

    const validProductId = isNonEmptyString(productId);
    const validQuantity =
      typeof quantity === 'number' && Number.isInteger(quantity) && quantity > 0;
    const validUnitPrice =
      typeof unitPrice === 'number' && Number.isFinite(unitPrice) && unitPrice >= 0;

    if (!validProductId) {
      errors.push(`items[${index}].productId es obligatorio y debe ser un texto no vacío.`);
    }
    if (!validQuantity) {
      errors.push(`items[${index}].quantity debe ser un entero positivo.`);
    }
    if (!validUnitPrice) {
      errors.push(`items[${index}].unitPrice debe ser un número finito mayor o igual que cero.`);
    }

    if (isNonEmptyString(productId) && validQuantity && validUnitPrice) {
      items.push({
        productId: productId.trim(),
        quantity: quantity as number,
        unitPrice: unitPrice as number,
      });
    }
  });

  return items;
}

function defaultBodyForStatus(status: number): ErrorResponse {
  if (status === 400) {
    return { code: 'VALIDATION_ERROR', message: 'La petición no es válida.' };
  }
  if (status === 404) {
    return { code: 'NOT_FOUND', message: 'La orden solicitada no existe.' };
  }
  if (status === 409) {
    return {
      code: 'CONFLICT',
      message: 'La operación entra en conflicto con el estado actual de la orden.',
    };
  }
  return { ...GENERIC_ERROR_BODY };
}

/**
 * El mapper es un puerto: su contrato exacto puede variar entre adaptadores.
 * Se invoca de forma tolerante y se normaliza la respuesta para no acoplar
 * el handler a una firma concreta.
 */
function invokeMapper(mapper: HttpErrorMapper, error: unknown): MappedHttpError | null {
  if (!mapper) {
    return null;
  }
  const target = mapper as unknown;
  try {
    if (typeof target === 'function') {
      return normalizeMapped((target as (value: unknown) => unknown)(error));
    }
    const record = target as Record<string, unknown>;
    const methodNames = ['map', 'toHttp', 'toHttpError', 'toResponse', 'mapError', 'handle'];
    for (const methodName of methodNames) {
      const candidate = record[methodName];
      if (typeof candidate === 'function') {
        const result = (candidate as (value: unknown) => unknown).call(record, error);
        return normalizeMapped(result);
      }
    }
  } catch {
    return null;
  }
  return null;
}

function normalizeMapped(result: unknown): MappedHttpError | null {
  if (!result || typeof result !== 'object') {
    return null;
  }
  const record = result as Record<string, unknown>;
  const rawStatus =
    typeof record.status === 'number' ? record.status : record.statusCode;
  if (typeof rawStatus !== 'number' || rawStatus < 400 || rawStatus > 599) {
    return null;
  }

  const bodyCandidate = (record.body ?? record.error) as unknown;
  if (bodyCandidate && typeof bodyCandidate === 'object') {
    const bodyRecord = bodyCandidate as Record<string, unknown>;
    if (typeof bodyRecord.code === 'string' && typeof bodyRecord.message === 'string') {
      return {
        status: rawStatus,
        body: { code: bodyRecord.code, message: bodyRecord.message },
      };
    }
  }
  if (typeof record.code === 'string' && typeof record.message === 'string') {
    return {
      status: rawStatus,
      body: { code: record.code, message: record.message },
    };
  }
  return { status: rawStatus, body: defaultBodyForStatus(rawStatus) };
}

function fallbackError(error: unknown): MappedHttpError {
  if (error instanceof OrderError) {
    const code = String(error.code);
    if (code.includes('VALIDATION')) {
      return { status: 400, body: { code, message: error.message } };
    }
    if (code.includes('ALREADY_EXISTS') || code.includes('DUPLICATE')) {
      return { status: 409, body: { code, message: error.message } };
    }
    if (code.includes('NOT_FOUND')) {
      return { status: 404, body: { code, message: error.message } };
    }
  }
  return { status: 500, body: { ...GENERIC_ERROR_BODY } };
}

function mapErrorToHttp(mapper: HttpErrorMapper, error: unknown): MappedHttpError {
  return invokeMapper(mapper, error) ?? fallbackError(error);
}

/** Handler HTTP de creación: valida la petición y delega en el caso de uso. */
export class CreateOrderHandler {
  constructor(
    private readonly createOrder: CreateOrderPort,
    private readonly errorMapper: HttpErrorMapper,
  ) {}

  async handle(request: Request, response: Response): Promise<void> {
    try {
      const input = this.parseBody(request.body);
      const order = await this.createOrder.execute(input);
      response.status(201).json(order);
    } catch (error) {
      const mapped = mapErrorToHttp(this.errorMapper, error);
      response.status(mapped.status).json(mapped.body);
    }
  }

  private parseBody(body: unknown): CreateOrderInput {
    // El DTO de interfaz solo marca la frontera; la validación se hace sobre
    // valores desconocidos para no confiar en el cuerpo recibido.
    const dto = (body ?? {}) as OrderRequestDto;
    const raw = dto as unknown as Record<string, unknown>;
    const errors: string[] = [];

    const orderId = raw.orderId;
    if (!isNonEmptyString(orderId)) {
      errors.push('orderId es obligatorio y debe ser un texto no vacío.');
    }

    const customerId = raw.customerId;
    if (!isNonEmptyString(customerId)) {
      errors.push('customerId es obligatorio y debe ser un texto no vacío.');
    }

    const items = parseItems(raw.items, errors);

    const total = raw.total;
    if (typeof total !== 'number' || !Number.isFinite(total) || total <= 0) {
      errors.push('total debe ser un número finito mayor que cero.');
    }

    let shippingAddress: string | undefined;
    if (raw.shippingAddress !== undefined) {
      if (!isNonEmptyString(raw.shippingAddress)) {
        errors.push('shippingAddress debe ser un texto no vacío cuando se envía.');
      } else {
        shippingAddress = raw.shippingAddress.trim();
      }
    }

    if (errors.length > 0) {
      throw new OrderValidationError(
        'La petición para crear la orden no es válida.',
        errors,
      );
    }

    const input: CreateOrderInput = {
      orderId: (orderId as string).trim(),
      customerId: (customerId as string).trim(),
      items: items as OrderItem[],
      total: total as number,
    };
    if (shippingAddress !== undefined) {
      input.shippingAddress = shippingAddress;
    }
    return input;
  }
}

/** Fábrica para componer el handler desde el adaptador de rutas. */
export function createCreateOrderHandler(
  createOrder: CreateOrderPort,
  errorMapper: HttpErrorMapper,
): (request: Request, response: Response) => Promise<void> {
  const handler = new CreateOrderHandler(createOrder, errorMapper);
  return handler.handle.bind(handler);
}

/** Exportación con el nombre pedido por el módulo de rutas. */
export const createOrderHandler = createCreateOrderHandler;

export default CreateOrderHandler;

// === ARCHIVO: app/src/interfaces/http/handlers/get-order.handler.ts ===
import type { Request, Response } from 'express';

import type { GetOrderPort } from '../../../application/get-order/get-order.port';
import {
  OrderError,
  OrderNotFoundError,
  OrderValidationError,
} from '../../../domain/order.errors';
import type { ErrorResponse } from '../../../domain/order.model';
import type { HttpErrorMapper } from '../http-error-mapper.port';

/** Resultado ya normalizado que el handler necesita para responder. */
interface MappedHttpError {
  status: number;
  body: ErrorResponse;
}

const GENERIC_ERROR_BODY: ErrorResponse = {
  code: 'INTERNAL_ERROR',
  message: 'Ocurrió un error interno al procesar la orden.',
};

function defaultBodyForStatus(status: number): ErrorResponse {
  if (status === 400) {
    return { code: 'VALIDATION_ERROR', message: 'La petición no es válida.' };
  }
  if (status === 404) {
    return { code: 'NOT_FOUND', message: 'La orden solicitada no existe.' };
  }
  if (status === 409) {
    return {
      code: 'CONFLICT',
      message: 'La operación entra en conflicto con el estado actual de la orden.',
    };
  }
  return { ...GENERIC_ERROR_BODY };
}

/** Invoca el puerto de mapeo de errores sin acoplarse a una firma concreta. */
function invokeMapper(mapper: HttpErrorMapper, error: unknown): MappedHttpError | null {
  if (!mapper) {
    return null;
  }
  const target = mapper as unknown;
  try {
    if (typeof target === 'function') {
      return normalizeMapped((target as (value: unknown) => unknown)(error));
    }
    const record = target as Record<string, unknown>;
    const methodNames = ['map', 'toHttp', 'toHttpError', 'toResponse', 'mapError', 'handle'];
    for (const methodName of methodNames) {
      const candidate = record[methodName];
      if (typeof candidate === 'function') {
        const result = (candidate as (value: unknown) => unknown).call(record, error);
        return normalizeMapped(result);
      }
    }
  } catch {
    return null;
  }
  return null;
}

function normalizeMapped(result: unknown): MappedHttpError | null {
  if (!result || typeof result !== 'object') {
    return null;
  }
  const record = result as Record<string, unknown>;
  const rawStatus =
    typeof record.status === 'number' ? record.status : record.statusCode;
  if (typeof rawStatus !== 'number' || rawStatus < 400 || rawStatus > 599) {
    return null;
  }

  const bodyCandidate = (record.body ?? record.error) as unknown;
  if (bodyCandidate && typeof bodyCandidate === 'object') {
    const bodyRecord = bodyCandidate as Record<string, unknown>;
    if (typeof bodyRecord.code === 'string' && typeof bodyRecord.message === 'string') {
      return {
        status: rawStatus,
        body: { code: bodyRecord.code, message: bodyRecord.message },
      };
    }
  }
  if (typeof record.code === 'string' && typeof record.message === 'string') {
    return {
      status: rawStatus,
      body: { code: record.code, message: record.message },
    };
  }
  return { status: rawStatus, body: defaultBodyForStatus(rawStatus) };
}

function fallbackError(error: unknown): MappedHttpError {
  if (error instanceof OrderError) {
    const code = String(error.code);
    if (code.includes('VALIDATION')) {
      return { status: 400, body: { code, message: error.message } };
    }
    if (code.includes('ALREADY_EXISTS') || code.includes('DUPLICATE')) {
      return { status: 409, body: { code, message: error.message } };
    }
    if (code.includes('NOT_FOUND')) {
      return { status: 404, body: { code, message: error.message } };
    }
  }
  return { status: 500, body: { ...GENERIC_ERROR_BODY } };
}

function mapErrorToHttp(mapper: HttpErrorMapper, error: unknown): MappedHttpError {
  return invokeMapper(mapper, error) ?? fallbackError(error);
}

/** Handler HTTP de lectura: valida el identificador y delega en el caso de uso. */
export class GetOrderHandler {
  constructor(
    private readonly getOrder: GetOrderPort,
    private readonly errorMapper: HttpErrorMapper,
  ) {}

  async handle(request: Request, response: Response): Promise<void> {
    try {
      const orderId = this.parseOrderId(request.params.orderId);
      const order = await this.getOrder.execute(orderId);
      if (!order) {
        throw new OrderNotFoundError(orderId);
      }
      response.status(200).json(order);
    } catch (error) {
      const mapped = mapErrorToHttp(this.errorMapper, error);
      response.status(mapped.status).json(mapped.body);
    }
  }

  private parseOrderId(raw: unknown): string {
    if (typeof raw !== 'string' || raw.trim().length === 0) {
      throw new OrderValidationError(
        'El identificador de la orden es obligatorio.',
        ['orderId debe ser un texto no vacío.'],
      );
    }
    return raw.trim();
  }
}

/** Fábrica para componer el handler desde el adaptador de rutas. */
export function createGetOrderHandler(
  getOrder: GetOrderPort,
  errorMapper: HttpErrorMapper,
): (request: Request, response: Response) => Promise<void> {
  const handler = new GetOrderHandler(getOrder, errorMapper);
  return handler.handle.bind(handler);
}

/** Alias con el nombre que consume el adaptador de rutas. */
export const getOrderHandler = createGetOrderHandler;

export default GetOrderHandler;

// === ARCHIVO: app/src/interfaces/http/handlers/update-order.handler.ts ===
import type { Request, Response } from 'express';

import type { UpdateOrderPort } from '../../../application/update-order/update-order.port';
import { OrderError, OrderValidationError } from '../../../domain/order.errors';
import type {
  ErrorResponse,
  OrderItem,
  UpdateOrderInput,
} from '../../../domain/order.model';
import type { HttpErrorMapper } from '../http-error-mapper.port';
import type { OrderRequestDto } from '../order.http.dto';

/** Resultado ya normalizado que el handler necesita para responder. */
interface MappedHttpError {
  status: number;
  body: ErrorResponse;
}

const GENERIC_ERROR_BODY: ErrorResponse = {
  code: 'INTERNAL_ERROR',
  message: 'Ocurrió un error interno al procesar la orden.',
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** Valida la lista de productos sin depender de los tipos de Express. */
function parseItems(raw: unknown, errors: string[]): OrderItem[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) {
    errors.push('items debe ser una lista con al menos un producto.');
    return undefined;
  }

  const items: OrderItem[] = [];
  raw.forEach((entry: unknown, index: number) => {
    if (typeof entry !== 'object' || entry === null) {
      errors.push(`items[${index}] debe ser un objeto.`);
      return;
    }
    const candidate = entry as Record<string, unknown>;
    const productId = candidate.productId;
    const quantity = candidate.quantity;
    const unitPrice = candidate.unitPrice;

    const validProductId = isNonEmptyString(productId);
    const validQuantity =
      typeof quantity === 'number' && Number.isInteger(quantity) && quantity > 0;
    const validUnitPrice =
      typeof unitPrice === 'number' && Number.isFinite(unitPrice) && unitPrice >= 0;

    if (!validProductId) {
      errors.push(`items[${index}].productId es obligatorio y debe ser un texto no vacío.`);
    }
    if (!validQuantity) {
      errors.push(`items[${index}].quantity debe ser un entero positivo.`);
    }
    if (!validUnitPrice) {
      errors.push(`items[${index}].unitPrice debe ser un número finito mayor o igual que cero.`);
    }

    if (isNonEmptyString(productId) && validQuantity && validUnitPrice) {
      items.push({
        productId: productId.trim(),
        quantity: quantity as number,
        unitPrice: unitPrice as number,
      });
    }
  });

  return items;
}

function defaultBodyForStatus(status: number): ErrorResponse {
  if (status === 400) {
    return { code: 'VALIDATION_ERROR', message: 'La petición no es válida.' };
  }
  if (status === 404) {
    return { code: 'NOT_FOUND', message: 'La orden solicitada no existe.' };
  }
  if (status === 409) {
    return {
      code: 'CONFLICT',
      message: 'La operación entra en conflicto con el estado actual de la orden.',
    };
  }
  return { ...GENERIC_ERROR_BODY };
}

/** Invoca el puerto de mapeo de errores sin acoplarse a una firma concreta. */
function invokeMapper(mapper: HttpErrorMapper, error: unknown): MappedHttpError | null {
  if (!mapper) {
    return null;
  }
  const target = mapper as unknown;
  try {
    if (typeof target === 'function') {
      return normalizeMapped((target as (value: unknown) => unknown)(error));
    }
    const record = target as Record<string, unknown>;
    const methodNames = ['map', 'toHttp', 'toHttpError', 'toResponse', 'mapError', 'handle'];
    for (const methodName of methodNames) {
      const candidate = record[methodName];
      if (typeof candidate === 'function') {
        const result = (candidate as (value: unknown) => unknown).call(record, error);
        return normalizeMapped(result);
      }
    }
  } catch {
    return null;
  }
  return null;
}

function normalizeMapped(result: unknown): MappedHttpError | null {
  if (!result || typeof result !== 'object') {
    return null;
  }
  const record = result as Record<string, unknown>;
  const rawStatus =
    typeof record.status === 'number' ? record.status : record.statusCode;
  if (typeof rawStatus !== 'number' || rawStatus < 400 || rawStatus > 599) {
    return null;
  }

  const bodyCandidate = (record.body ?? record.error) as unknown;
  if (bodyCandidate && typeof bodyCandidate === 'object') {
    const bodyRecord = bodyCandidate as Record<string, unknown>;
    if (typeof bodyRecord.code === 'string' && typeof bodyRecord.message === 'string') {
      return {
        status: rawStatus,
        body: { code: bodyRecord.code, message: bodyRecord.message },
      };
    }
  }
  if (typeof record.code === 'string' && typeof record.message === 'string') {
    return {
      status: rawStatus,
      body: { code: record.code, message: record.message },
    };
  }
  return { status: rawStatus, body: defaultBodyForStatus(rawStatus) };
}

function fallbackError(error: unknown): MappedHttpError {
  if (error instanceof OrderError) {
    const code = String(error.code);
    if (code.includes('VALIDATION')) {
      return { status: 400, body: { code, message: error.message } };
    }
    if (code.includes('ALREADY_EXISTS') || code.includes('DUPLICATE')) {
      return { status: 409, body: { code, message: error.message } };
    }
    if (code.includes('NOT_FOUND')) {
      return { status: 404, body: { code, message: error.message } };
    }
  }
  return { status: 500, body: { ...GENERIC_ERROR_BODY } };
}

function mapErrorToHttp(mapper: HttpErrorMapper, error: unknown): MappedHttpError {
  return invokeMapper(mapper, error) ?? fallbackError(error);
}

/** Handler HTTP de actualización: valida los cambios y delega en el caso de uso. */
export class UpdateOrderHandler {
  constructor(
    private readonly updateOrder: UpdateOrderPort,
    private readonly errorMapper: HttpErrorMapper,
  ) {}

  async handle(request: Request, response: Response): Promise<void> {
    try {
      const orderId = this.parseOrderId(request.params.orderId);
      const input = this.parseBody(request.body);
      const order = await this.updateOrder.execute(orderId, input);
      response.status(200).json(order);
    } catch (error) {
      const mapped = mapErrorToHttp(this.errorMapper, error);
      response.status(mapped.status).json(mapped.body);
    }
  }

  private parseOrderId(raw: unknown): string {
    if (!isNonEmptyString(raw)) {
      throw new OrderValidationError(
        'El identificador de la orden es obligatorio.',
        ['orderId debe ser un texto no vacío.'],
      );
    }
    return raw.trim();
  }

  private parseBody(body: unknown): UpdateOrderInput {
    const dto = (body ?? {}) as OrderRequestDto;
    const raw = dto as unknown as Record<string, unknown>;
    const errors: string[] = [];
    const input: UpdateOrderInput = {};

    if (raw.items !== undefined) {
      const items = parseItems(raw.items, errors);
      if (items && items.length > 0) {
        input.items = items;
      }
    }

    if (raw.total !== undefined) {
      if (typeof raw.total !== 'number' || !Number.isFinite(raw.total) || raw.total <= 0) {
        errors.push('total debe ser un número finito mayor que cero.');
      } else {
        input.total = raw.total;
      }
    }

    if (raw.shippingAddress !== undefined) {
      if (!isNonEmptyString(raw.shippingAddress)) {
        errors.push('shippingAddress debe ser un texto no vacío cuando se envía.');
      } else {
        input.shippingAddress = raw.shippingAddress.trim();
      }
    }

    if (errors.length > 0) {
      throw new OrderValidationError(
        'La petición para actualizar la orden no es válida.',
        errors,
      );
    }

    if (
      input.items === undefined &&
      input.total === undefined &&
      input.shippingAddress === undefined
    ) {
      throw new OrderValidationError(
        'La petición para actualizar la orden no contiene cambios.',
        ['Envía al menos uno de estos campos: items, total, shippingAddress.'],
      );
    }

    return input;
  }
}

/** Fábrica para componer el handler desde el adaptador de rutas. */
export function createUpdateOrderHandler(
  updateOrder: UpdateOrderPort,
  errorMapper: HttpErrorMapper,
): (request: Request, response: Response) => Promise<void> {
  const handler = new UpdateOrderHandler(updateOrder, errorMapper);
  return handler.handle.bind(handler);
}

/** Exportación con el nombre pedido por el módulo de rutas. */
export const updateOrderHandler = createUpdateOrderHandler;

export default UpdateOrderHandler;

// === ARCHIVO: app/src/interfaces/http/handlers/delete-order.handler.ts ===
import { Request, RequestHandler, Response } from 'express';
import {
  OrderAlreadyExistsError,
  OrderNotFoundError,
  OrderPersistenceError,
  OrderValidationError,
} from '../../../domain/order.errors';
import { ErrorResponse } from '../../../domain/order.model';
import { DeleteOrderPort } from '../../../application/delete-order/delete-order.port';
import { HttpErrorMapper } from '../http-error-mapper.port';

interface ResolvedHttpError {
  statusCode: number;
  body: ErrorResponse;
}

type ErrorMapperFunction = (error: unknown) => unknown;

interface ErrorMapperShape {
  map?: ErrorMapperFunction;
  toHttp?: ErrorMapperFunction;
  mapError?: ErrorMapperFunction;
  toHttpResponse?: ErrorMapperFunction;
}

interface DeleteOrderHandlerDependencies {
  deleteOrder?: DeleteOrderPort;
  deleteOrderUseCase?: DeleteOrderPort;
  deleteOrderPort?: DeleteOrderPort;
  useCase?: DeleteOrderPort;
  errorMapper?: HttpErrorMapper;
  httpErrorMapper?: HttpErrorMapper;
  mapper?: HttpErrorMapper;
  [key: string]: unknown;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isErrorResponse = (value: unknown): value is ErrorResponse =>
  isRecord(value) &&
  typeof value.code === 'string' &&
  typeof value.message === 'string';

const isDeleteOrderPort = (value: unknown): value is DeleteOrderPort =>
  isRecord(value) && typeof value.execute === 'function';

/**
 * Normaliza la respuesta del mapper para que el handler solo dependa del
 * contrato HTTP y no de detalles de infraestructura.
 */
const normalizeMappedError = (mapped: unknown): ResolvedHttpError | null => {
  if (Array.isArray(mapped) && mapped.length >= 2) {
    return normalizeMappedError({ statusCode: mapped[0], body: mapped[1] });
  }

  if (!isRecord(mapped)) {
    return null;
  }

  const rawStatus = mapped.statusCode ?? mapped.status ?? mapped.httpStatus;
  const statusCode =
    typeof rawStatus === 'number' &&
    Number.isInteger(rawStatus) &&
    rawStatus >= 400 &&
    rawStatus <= 599
      ? rawStatus
      : 500;

  const rawBody =
    mapped.body ?? mapped.error ?? mapped.response ?? mapped.payload;

  if (isErrorResponse(rawBody)) {
    return {
      statusCode,
      body: { code: rawBody.code, message: rawBody.message },
    };
  }

  if (isErrorResponse(mapped)) {
    return {
      statusCode,
      body: { code: mapped.code, message: mapped.message },
    };
  }

  return null;
};

const invokeErrorMapper = (
  errorMapper: HttpErrorMapper,
  error: unknown
): unknown => {
  const candidate: unknown = errorMapper;

  if (typeof candidate === 'function') {
    return (candidate as ErrorMapperFunction)(error);
  }

  if (!isRecord(candidate)) {
    return undefined;
  }

  const mapper = candidate as unknown as ErrorMapperShape;
  const methods = [
    mapper.map,
    mapper.toHttp,
    mapper.mapError,
    mapper.toHttpResponse,
  ];
  const method = methods.find(
    (candidateMethod): candidateMethod is ErrorMapperFunction =>
      typeof candidateMethod === 'function'
  );

  return method?.call(candidate, error);
};

const internalErrorResponse = (): ResolvedHttpError => ({
  statusCode: 500,
  body: {
    code: 'INTERNAL_ERROR',
    message: 'Error interno del servidor.',
  },
});

/**
 * Respaldo para pruebas del handler que no inyectan un mapper. El flujo HTTP
 * normal siempre delega primero en HttpErrorMapper.
 */
const mapKnownError = (error: unknown): ResolvedHttpError => {
  if (error instanceof OrderValidationError) {
    return {
      statusCode: 400,
      body: { code: error.code, message: error.message },
    };
  }

  if (error instanceof OrderNotFoundError) {
    return {
      statusCode: 404,
      body: { code: error.code, message: error.message },
    };
  }

  if (error instanceof OrderAlreadyExistsError) {
    return {
      statusCode: 409,
      body: { code: error.code, message: error.message },
    };
  }

  if (error instanceof OrderPersistenceError) {
    return {
      statusCode: 500,
      body: { code: error.code, message: 'Error interno del servidor.' },
    };
  }

  return internalErrorResponse();
};

const resolveHttpError = (
  errorMapper: HttpErrorMapper | undefined,
  error: unknown
): ResolvedHttpError => {
  if (!errorMapper) {
    return mapKnownError(error);
  }

  try {
    return (
      normalizeMappedError(invokeErrorMapper(errorMapper, error)) ??
      mapKnownError(error)
    );
  } catch {
    return mapKnownError(error);
  }
};

const resolveDependencies = (
  deleteOrderOrDependencies: DeleteOrderPort | DeleteOrderHandlerDependencies,
  errorMapper?: HttpErrorMapper
): { deleteOrder: DeleteOrderPort; errorMapper?: HttpErrorMapper } => {
  if (isDeleteOrderPort(deleteOrderOrDependencies)) {
    return {
      deleteOrder: deleteOrderOrDependencies,
      errorMapper,
    };
  }

  const dependencies = deleteOrderOrDependencies;
  const deleteOrder =
    dependencies.deleteOrder ??
    dependencies.deleteOrderUseCase ??
    dependencies.deleteOrderPort ??
    dependencies.useCase;
  const resolvedMapper =
    errorMapper ??
    dependencies.errorMapper ??
    dependencies.httpErrorMapper ??
    dependencies.mapper;

  if (!deleteOrder) {
    throw new Error(
      'DeleteOrderPort es obligatorio para construir el handler de eliminación.'
    );
  }

  return { deleteOrder, errorMapper: resolvedMapper };
};

export function deleteOrderHandler(
  deleteOrder: DeleteOrderPort
): RequestHandler;
export function deleteOrderHandler(
  deleteOrder: DeleteOrderPort,
  errorMapper: HttpErrorMapper
): RequestHandler;
export function deleteOrderHandler(
  dependencies: DeleteOrderHandlerDependencies
): RequestHandler;
export function deleteOrderHandler(
  deleteOrderOrDependencies: DeleteOrderPort | DeleteOrderHandlerDependencies,
  errorMapper?: HttpErrorMapper
): RequestHandler {
  const dependencies = resolveDependencies(
    deleteOrderOrDependencies,
    errorMapper
  );

  return async (req: Request, res: Response): Promise<void> => {
    try {
      const orderId = req.params.orderId?.trim();

      if (!orderId) {
        throw new OrderValidationError(
          'El identificador de la orden es obligatorio para eliminarla.',
          ['orderId no puede estar vacío']
        );
      }

      await dependencies.deleteOrder.execute(orderId);
      res.status(204).send();
    } catch (error: unknown) {
      const mappedError = resolveHttpError(dependencies.errorMapper, error);
      res.status(mappedError.statusCode).json(mappedError.body);
    }
  };
}

export default deleteOrderHandler;

// === ARCHIVO: app/src/interfaces/http/order.routes.ts ===
import {
  Router,
  type Request,
  type RequestHandler,
  type Response,
} from 'express';

import type { CreateOrderPort } from '../../application/create-order/create-order.port';
import type { DeleteOrderPort } from '../../application/delete-order/delete-order.port';
import type { GetOrderPort } from '../../application/get-order/get-order.port';
import type { UpdateOrderPort } from '../../application/update-order/update-order.port';
import {
  OrderAlreadyExistsError,
  OrderNotFoundError,
  OrderValidationError,
} from '../../domain/order.errors';
import { createCreateOrderHandler } from './handlers/create-order.handler';
import { createGetOrderHandler } from './handlers/get-order.handler';
import { createUpdateOrderHandler } from './handlers/update-order.handler';
import type {
  HttpErrorMapper,
  HttpErrorMapping,
} from './http-error-mapper.port';

/**
 * Dependencias que la capa de composición entrega al adaptador HTTP.
 * Se aceptan los nombres habituales de cada puerto de caso de uso.
 */
export interface OrderRoutesDependencies {
  readonly createOrder?: CreateOrderPort;
  readonly getOrder?: GetOrderPort;
  readonly updateOrder?: UpdateOrderPort;
  readonly deleteOrder?: DeleteOrderPort;
  readonly errorMapper?: HttpErrorMapper;
  readonly [key: string]: unknown;
}

export type OrderRouterDependencies = OrderRoutesDependencies;
export type OrderHttpDependencies = OrderRoutesDependencies;

interface ResolvedOrderDependencies {
  readonly createOrder?: CreateOrderPort;
  readonly getOrder?: GetOrderPort;
  readonly updateOrder?: UpdateOrderPort;
  readonly deleteOrder?: DeleteOrderPort;
  readonly errorMapper?: HttpErrorMapper;
}

type UseCaseKey = 'createOrder' | 'getOrder' | 'updateOrder' | 'deleteOrder';

const USE_CASE_KEYS: readonly UseCaseKey[] = [
  'createOrder',
  'getOrder',
  'updateOrder',
  'deleteOrder',
];

const ERROR_MAPPER_KEYS = ['errorMapper', 'httpErrorMapper', 'mapper'] as const;

const INTERNAL_ERROR_MESSAGE = 'No fue posible procesar la solicitud.';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasExecute(value: unknown): value is Record<string, unknown> & {
  execute: (...params: unknown[]) => unknown;
} {
  return isRecord(value) && typeof value.execute === 'function';
}

function hasMap(value: unknown): value is HttpErrorMapper {
  return isRecord(value) && typeof value.map === 'function';
}

/** Busca un puerto por su nombre habitual o su variante con sufijo. */
function findNamed(source: Record<string, unknown>, key: string): unknown {
  return source[key] ?? source[`${key}Port`] ?? source[`${key}UseCase`];
}

/**
 * Resuelve dependencias por nombre o, si no existen, por posición.
 * El orden posicional es createOrder, getOrder, updateOrder, deleteOrder.
 */
function resolveDependencies(args: readonly unknown[]): ResolvedOrderDependencies {
  const candidates: unknown[] = args.flatMap((arg) =>
    Array.isArray(arg) ? [...arg] : [arg],
  );
  const sources = candidates.filter(isRecord);

  const named = (key: string): unknown => {
    for (const source of sources) {
      const value = findNamed(source, key);
      if (value !== undefined) {
        return value;
      }
    }
    return undefined;
  };

  const positionalUseCases = candidates.filter(hasExecute);
  const resolvedUseCases = USE_CASE_KEYS.map((key, index) => {
    const value = named(key) ?? positionalUseCases[index];
    return value as unknown;
  });

  let errorMapper: unknown;
  for (const key of ERROR_MAPPER_KEYS) {
    errorMapper = named(key);
    if (errorMapper !== undefined) {
      break;
    }
  }
  if (errorMapper === undefined) {
    errorMapper = candidates.find(
      (candidate) => hasMap(candidate) && !hasExecute(candidate),
    );
  }

  return {
    createOrder: resolvedUseCases[0] as CreateOrderPort | undefined,
    getOrder: resolvedUseCases[1] as GetOrderPort | undefined,
    updateOrder: resolvedUseCases[2] as UpdateOrderPort | undefined,
    deleteOrder: resolvedUseCases[3] as DeleteOrderPort | undefined,
    errorMapper: hasMap(errorMapper) ? errorMapper : undefined,
  };
}

/** Mapeador de respaldo cuando la composición no entrega uno propio. */
const defaultErrorMapper: HttpErrorMapper = {
  map(error: unknown): HttpErrorMapping {
    if (error instanceof OrderValidationError) {
      return { status: 400, body: { code: error.code, message: error.message } };
    }
    if (error instanceof OrderNotFoundError) {
      return { status: 404, body: { code: error.code, message: error.message } };
    }
    if (error instanceof OrderAlreadyExistsError) {
      return { status: 409, body: { code: error.code, message: error.message } };
    }
    return {
      status: 500,
      body: { code: 'INTERNAL_ERROR', message: INTERNAL_ERROR_MESSAGE },
    };
  },
};

/** Responde 500 cuando falta el caso de uso de esa ruta. */
function unavailableHandler(): RequestHandler {
  return (_request: Request, response: Response): void => {
    response.status(500).json({
      code: 'INTERNAL_ERROR',
      message: INTERNAL_ERROR_MESSAGE,
    });
  };
}

function createDeleteHandler(
  deleteOrder: DeleteOrderPort | undefined,
  errorMapper: HttpErrorMapper,
): RequestHandler {
  if (!deleteOrder) {
    return unavailableHandler();
  }

  return async (request: Request, response: Response): Promise<void> => {
    try {
      await deleteOrder.execute(String(request.params.orderId));
      response.status(204).send();
    } catch (error) {
      const mapped = errorMapper.map(error);
      response.status(mapped.status).json(mapped.body);
    }
  };
}

/**
 * Construye el adaptador HTTP de pedidos. Las rutas quedan en la raíz del
 * router para exponer exactamente /orders y /orders/:orderId.
 */
export function createOrderRouter(...args: unknown[]): Router {
  const dependencies = resolveDependencies(args);
  const errorMapper = dependencies.errorMapper ?? defaultErrorMapper;
  const router = Router();

  router.post(
    '/orders',
    dependencies.createOrder
      ? createCreateOrderHandler(dependencies.createOrder, errorMapper)
      : unavailableHandler(),
  );
  router.get(
    '/orders/:orderId',
    dependencies.getOrder
      ? createGetOrderHandler(dependencies.getOrder, errorMapper)
      : unavailableHandler(),
  );
  router.put(
    '/orders/:orderId',
    dependencies.updateOrder
      ? createUpdateOrderHandler(dependencies.updateOrder, errorMapper)
      : unavailableHandler(),
  );
  router.delete(
    '/orders/:orderId',
    createDeleteHandler(dependencies.deleteOrder, errorMapper),
  );

  return router;
}

export function registerOrderRoutes(
  target: { use(router: Router): unknown },
  ...args: unknown[]
): Router {
  const router = createOrderRouter(...args);
  target.use(router);
  return router;
}

export const createOrderRoutes = createOrderRouter;
export const buildOrderRouter = createOrderRouter;
export const buildOrderRoutes = createOrderRouter;
export const orderRoutes = createOrderRouter;
export const orderRouter = createOrderRouter;
export const setupOrderRoutes = registerOrderRoutes;
export const configureOrderRoutes = registerOrderRoutes;

export default createOrderRouter;

// === ARCHIVO: app/src/infrastructure/config/app.config.ts ===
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

// === ARCHIVO: app/src/main.ts ===
import type { Server } from 'node:http';
import { startServer } from './server';

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return error.stack ?? error.message;
  }
  return String(error);
}

function registerShutdownHandlers(server: Server): void {
  let shuttingDown = false;

  const shutdown = (signal: NodeJS.Signals): void => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    console.log(`[server] ${signal} received, closing the HTTP server.`);

    server.close((error?: Error) => {
      if (error) {
        console.error(`[server] Error while closing the HTTP server: ${error.message}`);
        process.exitCode = 1;
        return;
      }
      console.log('[server] HTTP server closed.');
    });
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

export function bootstrap(): Server {
  return startServer();
}

if (require.main === module) {
  try {
    const server = bootstrap();
    registerShutdownHandlers(server);
  } catch (error) {
    console.error(`[bootstrap] Unable to start the Orders API: ${describeError(error)}`);
    process.exitCode = 1;
  }
}

// === ARCHIVO: app/src/app.ts ===
import express, {
  type Express,
  type NextFunction,
  type Request,
  type RequestHandler,
  type Response
} from 'express';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import {
  OrderAlreadyExistsError,
  OrderError,
  OrderNotFoundError,
  OrderPersistenceError,
  OrderValidationError
} from './domain/order.errors';
import type {
  CreateOrderInput,
  HealthResponse,
  Order,
  OrderItem,
  UpdateOrderInput
} from './domain/order.model';
import type { OrderRepository } from './domain/order.repository';
import type { CreateOrderUseCase } from './application/create-order/create-order.port';
import type { GetOrderUseCase } from './application/get-order/get-order.port';
import type { UpdateOrderUseCase } from './application/update-order/update-order.port';
import type { DeleteOrderUseCase } from './application/delete-order/delete-order.port';
import { DynamoOrderRepository } from './infrastructure/dynamodb/dynamo-order.repository';
import { loadConfig, type AppConfig } from './infrastructure/config/app.config';
import type {
  HttpErrorMapper,
  HttpErrorMapping
} from './interfaces/http/http-error-mapper.port';
import {
  registerOrderRoutes,
  type OrderRoutesDependencies
} from './interfaces/http/order.routes';

/**
 * Composición de la aplicación: casos de uso, adaptadores HTTP y repositorio DynamoDB.
 * La lógica de persistencia vive en el adaptador; este archivo solo conecta piezas.
 */
class CreateOrder implements CreateOrderUseCase {
  constructor(private readonly orders: OrderRepository) {}

  async execute(input: CreateOrderInput): Promise<Order> {
    const validInput = validateCreateInput(input);
    const now = new Date().toISOString();
    const order: Order = {
      orderId: validInput.orderId,
      customerId: validInput.customerId,
      status: 'CREATED',
      createdAt: now,
      updatedAt: now,
      items: validInput.items,
      total: validInput.total,
      ...(validInput.shippingAddress !== undefined
        ? { shippingAddress: validInput.shippingAddress }
        : {})
    };

    await this.orders.create(order);
    return order;
  }
}

class GetOrder implements GetOrderUseCase {
  constructor(private readonly orders: OrderRepository) {}

  async execute(orderId: string): Promise<Order> {
    const validOrderId = requiredText(orderId, 'orderId');
    const order = await this.orders.findById(validOrderId);

    if (order === null) {
      throw new OrderNotFoundError(validOrderId);
    }
    return order;
  }
}

class UpdateOrder implements UpdateOrderUseCase {
  constructor(private readonly orders: OrderRepository) {}

  async execute(orderId: string, input: UpdateOrderInput): Promise<Order> {
    const validOrderId = requiredText(orderId, 'orderId');
    const changes = validateUpdateInput(input);
    return this.orders.update(validOrderId, changes);
  }
}

class DeleteOrder implements DeleteOrderUseCase {
  constructor(private readonly orders: OrderRepository) {}

  async execute(orderId: string): Promise<void> {
    const validOrderId = requiredText(orderId, 'orderId');
    await this.orders.delete(validOrderId);
  }
}

class ApplicationHttpErrorMapper implements HttpErrorMapper {
  map(error: unknown): HttpErrorMapping {
    if (error instanceof OrderValidationError) {
      return {
        status: 400,
        body: { code: error.code, message: error.message }
      };
    }

    if (error instanceof OrderAlreadyExistsError) {
      return {
        status: 409,
        body: { code: error.code, message: error.message }
      };
    }

    if (error instanceof OrderNotFoundError) {
      return {
        status: 404,
        body: { code: error.code, message: error.message }
      };
    }

    if (error instanceof OrderPersistenceError) {
      return {
        status: 500,
        body: { code: error.code, message: 'Internal server error' }
      };
    }

    if (error instanceof OrderError) {
      return {
        status: 500,
        body: { code: error.code, message: 'Internal server error' }
      };
    }

    if (isMalformedJsonError(error)) {
      return {
        status: 400,
        body: {
          code: 'INVALID_JSON',
          message: 'The request body contains invalid JSON.'
        }
      };
    }

    return {
      status: 500,
      body: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error'
      }
    };
  }
}

function validationError(message: string, detail: string): OrderValidationError {
  return new OrderValidationError(message, [detail]);
}

function requiredText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw validationError('The order request is invalid.', `${field} is required.`);
  }
  return value.trim();
}

function positiveNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw validationError(
      'The order request is invalid.',
      `${field} must be a finite positive number.`
    );
  }
  return value;
}

function optionalAddress(value: unknown): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'string') {
    throw validationError(
      'The order request is invalid.',
      'shippingAddress must be a string when provided.'
    );
  }
  return value.trim();
}

function normalizeItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw validationError(
      'The order request is invalid.',
      'items must contain at least one order item.'
    );
  }

  return value.map((entry: unknown, index: number): OrderItem => {
    if (entry === null || typeof entry !== 'object') {
      throw validationError(
        'The order request is invalid.',
        `items[${index}] must be an object.`
      );
    }

    const candidate = entry as Record<string, unknown>;
    const productId = requiredText(candidate.productId, `items[${index}].productId`);
    const quantity = candidate.quantity;
    const unitPrice = candidate.unitPrice;

    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity <= 0) {
      throw validationError(
        'The order request is invalid.',
        `items[${index}].quantity must be a positive integer.`
      );
    }

    if (typeof unitPrice !== 'number' || !Number.isFinite(unitPrice) || unitPrice <= 0) {
      throw validationError(
        'The order request is invalid.',
        `items[${index}].unitPrice must be a finite positive number.`
      );
    }

    return { productId, quantity, unitPrice };
  });
}

function validateCreateInput(input: CreateOrderInput): CreateOrderInput {
  if (input === null || typeof input !== 'object') {
    throw validationError('The order request is invalid.', 'A request body is required.');
  }

  const normalized: CreateOrderInput = {
    orderId: requiredText(input.orderId, 'orderId'),
    customerId: requiredText(input.customerId, 'customerId'),
    items: normalizeItems(input.items),
    total: positiveNumber(input.total, 'total')
  };
  const shippingAddress = optionalAddress(input.shippingAddress);

  if (shippingAddress !== undefined) {
    normalized.shippingAddress = shippingAddress;
  }
  return normalized;
}

function validateUpdateInput(input: UpdateOrderInput): UpdateOrderInput {
  if (input === null || typeof input !== 'object') {
    throw validationError('The order request is invalid.', 'A request body is required.');
  }

  const changes: UpdateOrderInput = {};
  let hasChanges = false;

  if (input.items !== undefined) {
    changes.items = normalizeItems(input.items);
    hasChanges = true;
  }

  if (input.total !== undefined) {
    changes.total = positiveNumber(input.total, 'total');
    hasChanges = true;
  }

  if (input.shippingAddress !== undefined) {
    changes.shippingAddress = optionalAddress(input.shippingAddress);
    hasChanges = true;
  }

  if (!hasChanges) {
    throw validationError(
      'The order request is invalid.',
      'At least one of items, total or shippingAddress must be provided.'
    );
  }

  return changes;
}

function isMalformedJsonError(error: unknown): boolean {
  if (!(error instanceof SyntaxError)) {
    return false;
  }
  const candidate = error as SyntaxError & { status?: unknown };
  return candidate.status === 400 || 'body' in candidate;
}

function isRouter(value: unknown): value is RequestHandler {
  return typeof value === 'function' && 'handle' in value && 'stack' in value;
}

function isMounted(app: Express, router: RequestHandler): boolean {
  const candidate = app as unknown as {
    _router?: { stack?: Array<{ handle?: unknown }> };
  };
  return candidate._router?.stack?.some((layer) => layer.handle === router) ?? false;
}

function mountOrderRoutes(app: Express, dependencies: OrderRoutesDependencies): void {
  const register = registerOrderRoutes as unknown as (...args: unknown[]) => unknown;
  const result = register.length === 1
    ? register(dependencies)
    : register(app, dependencies);

  if (isRouter(result) && !isMounted(app, result)) {
    app.use(result);
  }
}

export function createApp(config: AppConfig = loadConfig()): Express {
  const app = express();
  const errorMapper: HttpErrorMapper = new ApplicationHttpErrorMapper();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_request: Request, response: Response): void => {
    const body: HealthResponse = { status: 'ok' };
    response.status(200).json(body);
  });

  const dynamoClient = new DynamoDBClient({
    region: config.awsRegion,
    ...(config.dynamoDbEndpoint !== undefined
      ? { endpoint: config.dynamoDbEndpoint }
      : {})
  });
  const documentClient = DynamoDBDocumentClient.from(dynamoClient, {
    marshallOptions: { removeUndefinedValues: true }
  });
  const orders: OrderRepository = new DynamoOrderRepository(documentClient, config);

  const dependencies: OrderRoutesDependencies = {
    createOrder: new CreateOrder(orders),
    getOrder: new GetOrder(orders),
    updateOrder: new UpdateOrder(orders),
    deleteOrder: new DeleteOrder(orders),
    errorMapper
  };

  mountOrderRoutes(app, dependencies);

  app.use((request: Request, response: Response): void => {
    response.status(404).json({
      code: 'ROUTE_NOT_FOUND',
      message: `Route ${request.method} ${request.originalUrl} was not found.`
    });
  });

  app.use(
    (
      error: unknown,
      _request: Request,
      response: Response,
      next: NextFunction
    ): void => {
      if (response.headersSent) {
        next(error);
        return;
      }
      const mapped = errorMapper.map(error);
      response.status(mapped.status).json(mapped.body);
    }
  );

  return app;
}

export default createApp;

// === ARCHIVO: app/src/server.ts ===
import { createServer as createNodeHttpServer, type Server } from 'node:http';
import { createApp } from './app';
import { loadConfig, type AppConfig } from './infrastructure/config/app.config';

/**
 * Construye el servidor sin abrir el puerto ni contactar servicios externos.
 * Esta separación permite probar la aplicación HTTP sin dejar sockets abiertos.
 */
export function createHttpServer(config: AppConfig = loadConfig()): Server {
  const app = createApp(config);
  const server = createNodeHttpServer(app);

  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;

  return server;
}

/**
 * Arranca únicamente el listener HTTP. Los clientes de DynamoDB se crean de
 * forma diferida en la primera operación, por lo que una dependencia externa
 * caída no impide que el proceso quede escuchando.
 */
export function startServer(config: AppConfig = loadConfig()): Server {
  const server = createHttpServer(config);

  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`[server] Port ${config.port} is already in use.`);
    } else {
      console.error(`[server] HTTP server error: ${error.message}`);
    }
    process.exitCode = 1;
  });

  server.listen(config.port, '0.0.0.0', () => {
    console.log(`[server] Orders API listening on http://localhost:${config.port}`);
    console.log(`[server] Health check available at http://localhost:${config.port}/health`);
    console.log(
      `[server] DynamoDB table configured as ${config.dynamoDbTableName} in ${config.awsRegion}.`
    );
  });

  return server;
}

export const createServer = createHttpServer;

// === ARCHIVO: infra/versions.tf ===
terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 5.100.0"
    }
  }
}

// === ARCHIVO: infra/providers.tf ===
provider "aws" {
  region = "us-east-1"
}

// === ARCHIVO: infra/variables.tf ===
variable "aws_region" {
  description = "Región de AWS donde se aprovisionan la tabla de pedidos y la política de acceso. Debe coincidir con la región configurada por el proveedor."
  type        = string
  default     = "us-east-1"

  validation {
    condition     = can(regex("^[a-z]{2}(-[a-z]+)+-[0-9]$", var.aws_region))
    error_message = "aws_region debe tener el formato de una región válida de AWS, por ejemplo us-east-1."
  }
}

variable "project_name" {
  description = "Nombre corto del proyecto. Se utiliza como prefijo de los recursos y como etiqueta común para facilitar su identificación."
  type        = string
  default     = "orders-crud"

  validation {
    condition = (
      length(var.project_name) >= 3 &&
      length(var.project_name) <= 32 &&
      can(regex("^[a-z0-9][a-z0-9-]*[a-z0-9]$", var.project_name))
    )
    error_message = "project_name debe tener entre 3 y 32 caracteres y contener solo minúsculas, números y guiones, sin comenzar ni terminar en guion."
  }
}

variable "environment" {
  description = "Nombre del entorno de despliegue. Forma parte del nombre de los recursos y se propaga a sus etiquetas."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "qa", "staging", "prod"], var.environment)
    error_message = "environment debe ser uno de los valores permitidos: dev, qa, staging o prod."
  }
}

variable "table_name" {
  description = "Nombre completo opcional para la tabla DynamoDB. Si se omite, el módulo construye un nombre con el proyecto, el entorno y el sufijo orders."
  type        = string
  default     = null

  validation {
    condition = var.table_name == null ? true : (
      length(var.table_name) >= 3 &&
      length(var.table_name) <= 255 &&
      can(regex("^[A-Za-z0-9_.-]+$", var.table_name))
    )
    error_message = "table_name debe tener entre 3 y 255 caracteres y solo puede contener letras, números, puntos, guiones y guiones bajos."
  }
}

variable "tags" {
  description = "Etiquetas adicionales que se combinan con las etiquetas estándar del proyecto. No deben incluir credenciales ni información sensible."
  type        = map(string)
  default     = {}
}

variable "enable_point_in_time_recovery" {
  description = "Indica si DynamoDB debe conservar copias de recuperación continua para restaurar la tabla a un instante anterior."
  type        = bool
  default     = true
}

variable "enable_server_side_encryption" {
  description = "Indica si la tabla debe mantener cifrado del lado del servidor. Se recomienda conservarlo activo en todos los entornos."
  type        = bool
  default     = true
}

variable "enable_deletion_protection" {
  description = "Protege la tabla contra eliminaciones accidentales. Puede desactivarse en entornos efímeros de desarrollo para facilitar su limpieza."
  type        = bool
  default     = false
}

// === ARCHIVO: infra/modules/orders-table/variables.tf ===
variable "project_name" {
  description = "Nombre del proyecto propietario de la tabla. Se usa para construir nombres deterministas y etiquetar los recursos del módulo."
  type        = string
  default     = "orders-crud"

  validation {
    condition = (
      length(var.project_name) >= 3 &&
      length(var.project_name) <= 32 &&
      can(regex("^[a-z0-9][a-z0-9-]*[a-z0-9]$", var.project_name))
    )
    error_message = "project_name debe tener entre 3 y 32 caracteres, usar minúsculas, números o guiones, y no puede iniciar ni terminar con guion."
  }
}

variable "environment" {
  description = "Entorno lógico en el que se crea la tabla. Forma parte del prefijo de nombres y de las etiquetas estándar."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "qa", "staging", "prod"], var.environment)
    error_message = "environment debe ser dev, qa, staging o prod."
  }
}

variable "table_name" {
  description = "Nombre completo opcional de la tabla. Cuando es null se utiliza el prefijo del módulo seguido del sufijo orders."
  type        = string
  default     = null

  validation {
    condition = var.table_name == null ? true : (
      length(var.table_name) >= 3 &&
      length(var.table_name) <= 255 &&
      can(regex("^[A-Za-z0-9_.-]+$", var.table_name))
    )
    error_message = "table_name debe cumplir las reglas de nombres de DynamoDB: entre 3 y 255 caracteres y solo letras, números, puntos, guiones o guiones bajos."
  }
}

variable "tags" {
  description = "Mapa de etiquetas adicionales para la tabla y la política IAM. Las etiquetas estándar del módulo se combinan con estos valores."
  type        = map(string)
  default     = {}
}

variable "enable_point_in_time_recovery" {
  description = "Activa la recuperación a un punto en el tiempo de DynamoDB para proteger los pedidos ante escrituras o eliminaciones incorrectas."
  type        = bool
  default     = true
}

variable "enable_server_side_encryption" {
  description = "Activa el cifrado en reposo de la tabla mediante el cifrado administrado por DynamoDB."
  type        = bool
  default     = true
}

variable "enable_deletion_protection" {
  description = "Impide eliminar la tabla mientras la protección esté activa. En desarrollo puede mantenerse desactivada para facilitar la destrucción del entorno."
  type        = bool
  default     = false
}

// === ARCHIVO: infra/modules/orders-table/main.tf ===
locals {
  name_prefix        = "${var.project_name}-${var.environment}"
  default_table_name = "${local.name_prefix}-orders"
  table_name         = coalesce(var.table_name, local.default_table_name)

  common_tags = merge(
    {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
      Component   = "orders-table"
    },
    var.tags
  )
}

resource "aws_dynamodb_table" "orders" {
  name         = local.table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "orderId"
  table_class  = "STANDARD"

  deletion_protection_enabled = var.enable_deletion_protection

  attribute {
    name = "orderId"
    type = "S"
  }

  server_side_encryption {
    enabled = var.enable_server_side_encryption
  }

  point_in_time_recovery {
    enabled = var.enable_point_in_time_recovery
  }

  tags = merge(
    local.common_tags,
    {
      Name = local.table_name
    }
  )
}

// === ARCHIVO: infra/modules/orders-table/iam.tf ===
locals {
  iam_policy_name = "${local.name_prefix}-orders-data-access"
}

data "aws_iam_policy_document" "orders_table_access" {
  statement {
    sid    = "OrdersTableDataAccess"
    effect = "Allow"

    actions = [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:DeleteItem",
      "dynamodb:Query",
      "dynamodb:ConditionCheckItem"
    ]

    resources = [
      aws_dynamodb_table.orders.arn
    ]
  }
}

resource "aws_iam_policy" "orders_table_access" {
  name        = local.iam_policy_name
  path        = "/"
  description = "Permisos mínimos de lectura y escritura sobre los elementos de la tabla ${aws_dynamodb_table.orders.name}, sin acceso administrativo ni operaciones Scan."
  policy      = data.aws_iam_policy_document.orders_table_access.json

  tags = merge(
    local.common_tags,
    {
      Name = local.iam_policy_name
    }
  )
}

// === ARCHIVO: infra/modules/orders-table/outputs.tf ===
output "table_name" {
  description = "Nombre de la tabla DynamoDB de pedidos que debe utilizar la aplicación en su configuración."
  value       = aws_dynamodb_table.orders.name
}

output "table_arn" {
  description = "ARN completo de la tabla de pedidos, útil para componer políticas o conceder acceso desde otros módulos."
  value       = aws_dynamodb_table.orders.arn
}

output "table_id" {
  description = "Identificador de la tabla administrada por Terraform. Normalmente coincide con su nombre y facilita las referencias entre módulos."
  value       = aws_dynamodb_table.orders.id
}

output "iam_policy_arn" {
  description = "ARN de la política IAM de acceso a datos que puede asociarse al rol de ejecución de la aplicación."
  value       = aws_iam_policy.orders_table_access.arn
}

output "iam_policy_name" {
  description = "Nombre de la política IAM creada para acceder a los elementos de la tabla sin permisos administrativos."
  value       = aws_iam_policy.orders_table_access.name
}

output "partition_key_name" {
  description = "Nombre del atributo que actúa como clave de partición. El contrato del módulo mantiene orderId como única clave primaria."
  value       = aws_dynamodb_table.orders.hash_key
}

// === ARCHIVO: infra/terraform.tfvars ===
# Valores base de la configuración raíz de Terraform.
#
# Este archivo se carga automáticamente al ejecutar plan o apply desde infra/.
# No contiene credenciales: la autenticación se resuelve mediante el perfil
# local de AWS, variables de entorno o el rol asignado al proceso de CI/CD.

aws_region   = "us-east-1"
project_name = "orders-crud"
environment  = "dev"

# Al dejar table_name en null, el módulo construye el nombre a partir del
# proyecto y del entorno. También puede fijarse un nombre explícito, por
# ejemplo "orders-crud-dev-orders", respetando las reglas de DynamoDB.
table_name = null

# Etiquetas comunes para facilitar la búsqueda de recursos, la asignación de
# costos y la identificación del responsable operativo en la consola de AWS.
tags = {
  ManagedBy   = "terraform"
  Project     = "orders-crud"
  Environment = "dev"
  Owner       = "backend-team"
}

# La recuperación a un punto en el tiempo protege los pedidos ante escrituras
# o eliminaciones incorrectas y permite restaurar la tabla dentro de la ventana
# soportada por DynamoDB.
enable_point_in_time_recovery = true

# El cifrado en reposo se mantiene activo en todos los entornos.
enable_server_side_encryption = true

# En desarrollo se permite destruir la infraestructura sin desactivar antes una
# protección adicional. Para producción debe sobrescribirse con true.
enable_deletion_protection = false

// === ARCHIVO: infra/README.md ===
# Infraestructura de la tabla de órdenes

Este directorio contiene la configuración raíz de Terraform que aprovisiona la
tabla DynamoDB utilizada por el CRUD de órdenes y una política IAM de acceso a
datos. El diseño separa la composición del entorno, ubicada en la raíz, de la
definición reutilizable del recurso, ubicada en modules/orders-table.

## Estructura

    infra/
    ├── versions.tf                  Versión de Terraform y proveedor AWS fijado
    ├── providers.tf                 Configuración del proveedor AWS
    ├── variables.tf                 Variables de la configuración raíz
    ├── main.tf                      Invocación del módulo orders_table
    ├── outputs.tf                   Valores exportados para la aplicación
    ├── terraform.tfvars             Valores base cargados automáticamente
    ├── environments/
    │   └── dev/
    │       └── terraform.tfvars     Sobrescrituras explícitas de desarrollo
    └── modules/
        └── orders-table/
            ├── main.tf              Tabla DynamoDB orderId
            ├── iam.tf               Política IAM limitada a la tabla
            ├── variables.tf         Contrato de entrada del módulo
            └── outputs.tf           Nombre, ARN y metadatos exportados

La tabla utiliza orderId como clave de partición de tipo string, modo de
facturación PAY_PER_REQUEST, cifrado del lado del servidor y recuperación a un
punto en el tiempo. La política IAM creada por el módulo concede únicamente
operaciones de datos sobre el ARN de la tabla; no otorga permisos
administrativos ni habilita Scan.

## Requisitos y credenciales

Se requiere Terraform 1.9 o una versión compatible dentro del rango declarado
en versions.tf, además de credenciales AWS con permisos para administrar
DynamoDB e IAM. Las credenciales no se escriben en los archivos tfvars: pueden
provenir de un perfil del AWS CLI, de variables de entorno o del rol de
ejecución del pipeline. Antes de operar conviene confirmar la cuenta y la
identidad activa para evitar aplicar cambios en un entorno equivocado.

## Flujo de trabajo

Todos los comandos se ejecutan desde el directorio infra/. Primero se normaliza
el formato y se inicializa el directorio de trabajo:

    terraform fmt -recursive
    terraform init

Después se valida la configuración y se revisa el plan antes de crear o
modificar recursos:

    terraform validate
    terraform plan -var-file="environments/dev/terraform.tfvars"

La aplicación de cambios utiliza exactamente el mismo archivo de variables que
el plan aprobado:

    terraform apply -var-file="environments/dev/terraform.tfvars"

Terraform carga automáticamente terraform.tfvars como base. El parámetro
-var-file incorpora además las sobrescrituras de desarrollo, por lo que el
entorno dev queda seleccionado de forma explícita y reproducible. Para otros
entornos puede añadirse otro directorio bajo environments/ sin duplicar el
módulo ni la configuración raíz.

## Salidas disponibles

La configuración raíz publica tres valores:

- orders_table_name: nombre de la tabla que la aplicación debe usar al
  configurar su repositorio de órdenes.
- orders_table_arn: ARN completo de la tabla para integraciones y referencias
  de infraestructura.
- orders_table_iam_policy_arn: ARN de la política de acceso a datos que puede
  asociarse al rol de ejecución de la aplicación.

Pueden consultarse todas las salidas o una en particular con:

    terraform output
    terraform output -raw orders_table_name
    terraform output -raw orders_table_iam_policy_arn

El módulo también expone internamente table_name, table_arn, table_id,
iam_policy_arn, iam_policy_name y partition_key_name. Los consumidores externos
deben preferir las salidas de la raíz, que forman el contrato estable del
entorno.

## Destrucción del entorno de desarrollo

Cuando el entorno ya no sea necesario, se revisa y ejecuta la destrucción con
las mismas variables usadas durante su creación:

    terraform plan -destroy -var-file="environments/dev/terraform.tfvars"
    terraform destroy -var-file="environments/dev/terraform.tfvars"

La protección contra eliminación está desactivada únicamente para facilitar
este ciclo en desarrollo. Antes de promover la configuración a producción debe
sobrescribirse enable_deletion_protection con true y revisar cuidadosamente el
plan resultante.

// === ARCHIVO: infra/environments/dev/terraform.tfvars ===
# Sobrescrituras del entorno de desarrollo.
#
# Se aplican de forma explícita desde infra/:
# terraform plan -var-file="environments/dev/terraform.tfvars"
# terraform apply -var-file="environments/dev/terraform.tfvars"

aws_region   = "us-east-1"
project_name = "orders-crud"
environment  = "dev"

# Nombre determinista para el entorno. Si se cambia a null, el módulo vuelve a
# derivarlo a partir del prefijo del proyecto y del entorno.
table_name = "orders-crud-dev-orders"

# Las etiquetas específicas del entorno complementan las etiquetas base y
# permiten distinguir estos recursos de otros despliegues del mismo proyecto.
tags = {
  ManagedBy   = "terraform"
  Project     = "orders-crud"
  Environment = "development"
  Owner       = "backend-team"
  Purpose     = "orders-crud-local-validation"
}

# Se conserva la protección de datos aunque el entorno sea efímero: las pruebas
# de actualización y eliminación del CRUD no deben dejar la tabla sin respaldo
# ante cambios accidentales.
enable_point_in_time_recovery = true
enable_server_side_encryption = true

# Desarrollo prioriza poder reconstruir el entorno sin pasos manuales. La
# protección contra eliminación debe activarse al preparar producción.
enable_deletion_protection = false

// === ARCHIVO: infra/main.tf ===
# La configuración y las restricciones del proveedor AWS se mantienen en
# providers.tf y versions.tf. Esta composición define las etiquetas comunes
# y ensambla la tabla DynamoDB que utilizará la aplicación de órdenes.

data "aws_region" "current" {}

locals {
  common_tags = merge(
    {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
      Component   = "orders-table"
      Region      = data.aws_region.current.name
    },
    var.tags
  )
}

module "orders_table" {
  source = "./modules/orders-table"

  project_name = var.project_name
  environment  = var.environment
  table_name   = var.table_name
  tags         = local.common_tags

  enable_point_in_time_recovery = var.enable_point_in_time_recovery
  enable_server_side_encryption = var.enable_server_side_encryption
  enable_deletion_protection    = var.enable_deletion_protection
}

// === ARCHIVO: infra/outputs.tf ===
output "table_name" {
  description = "Nombre de la tabla DynamoDB que debe configurar la aplicación para persistir las órdenes."
  value       = module.orders_table.table_name
}

output "table_arn" {
  description = "ARN de la tabla de órdenes para referencias entre módulos y composición de permisos."
  value       = module.orders_table.table_arn
}

output "table_id" {
  description = "Identificador administrado por Terraform de la tabla DynamoDB de órdenes."
  value       = module.orders_table.table_id
}

output "iam_policy_arn" {
  description = "ARN de la política IAM de acceso a datos que debe asociarse al rol de ejecución de la aplicación."
  value       = module.orders_table.iam_policy_arn
}

output "iam_policy_name" {
  description = "Nombre de la política IAM que concede únicamente las operaciones de datos requeridas por el CRUD."
  value       = module.orders_table.iam_policy_name
}

output "partition_key_name" {
  description = "Nombre de la clave de partición de la tabla, utilizada por el repositorio para localizar cada orden."
  value       = module.orders_table.partition_key_name
}

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  dynamodb-local:
    image: "amazon/dynamodb-local:2.5.2"
    command: ["-jar","DynamoDBLocal.jar","-sharedDb","-inMemory"]
    ports:
      - "127.0.0.1:8000:8000"
    healthcheck:
      test: ["CMD-SHELL","bash -c ':> /dev/tcp/127.0.0.1/8000' || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 5s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| DynamoDB Local | `amazon/dynamodb-local:2.5.2` | 8000 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.

Tablas de DynamoDB: `orders-test` (pk `orderId`).


// === ARCHIVO: infra-local/dynamodb/create-tables.sh ===
#!/usr/bin/env bash
# Crea las tablas en DynamoDB Local (idempotente). Credenciales dummy: DynamoDB Local no valida firmas.
set -euo pipefail

export AWS_ACCESS_KEY_ID=local
export AWS_SECRET_ACCESS_KEY=local
export AWS_REGION=us-east-1
ENDPOINT="${DYNAMODB_ENDPOINT:-http://localhost:8000}"

create_table() {
  local name="$1" pk="$2" sk="${3:-}"
  if aws dynamodb describe-table --table-name "$name" --endpoint-url "$ENDPOINT" >/dev/null 2>&1; then
    echo "Tabla $name ya existe"
    return
  fi
  local attrs="AttributeName=$pk,AttributeType=S"
  local keys="AttributeName=$pk,KeyType=HASH"
  if [ -n "$sk" ]; then
    attrs="$attrs AttributeName=$sk,AttributeType=S"
    keys="$keys AttributeName=$sk,KeyType=RANGE"
  fi
  # shellcheck disable=SC2086
  aws dynamodb create-table --table-name "$name" --attribute-definitions $attrs --key-schema $keys \
    --billing-mode PAY_PER_REQUEST --endpoint-url "$ENDPOINT" >/dev/null
  echo "Tabla $name creada"
}

create_table "orders-test" "orderId"

```
