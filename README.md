# Implementación de CRUD de ordenes en DynamoDB

El sistema debe permitir la creación, lectura, actualización y eliminación de ordenes en una tabla DynamoDB. Cada orden tiene un identificador único, un estado, una fecha de creación y una lista de productos con sus cantidades. El sistema debe validar que no se creen ordenes con identificadores duplicados y que los productos tengan cantidades positivas. En caso de error, el sistema debe retornar un mensaje descriptivo.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | CRUD de ordenes sobre DynamoDB |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 8 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm · Terraform 1.5+.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración inicial y creación de ordenes

**Objetivo:** Configurar el entorno de desarrollo y permitir la creación de nuevas ordenes.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Configura el entorno de desarrollo con Terraform para desplegar la infraestructura necesaria.
- Implementa la funcionalidad para crear nuevas ordenes en DynamoDB, validando los requisitos mencionados.

**Entregable:** Entorno de desarrollo configurado y endpoint REST para crear ordenes.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza Terraform para gestionar la infraestructura como código.
- Valida los datos de entrada antes de persistir la orden en DynamoDB.

</details>

### Fase 2: Lectura y actualización de ordenes

**Objetivo:** Implementar endpoints para leer y actualizar ordenes existentes.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Crea un endpoint para leer una orden por su identificador.
- Implementa la funcionalidad para actualizar una orden existente, validando que los nuevos datos cumplan con los requisitos del sistema.

**Entregable:** Endpoints REST para leer y actualizar ordenes en DynamoDB.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza los métodos adecuados de DynamoDB para leer y actualizar datos.
- Maneja posibles errores de lectura y actualización de manera adecuada.

</details>

### Fase 3: Eliminación de ordenes y decisiones de diseño

**Objetivo:** Implementar un endpoint para eliminar ordenes y tomar decisiones de diseño informadas.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Documenta que el primer borrado de una orden existente responde 204 y que un borrado posterior responde 404, relacionando esta semántica con los casos de aceptación de p9 y p10.
- Explica el uso de la condición de existencia en DynamoDB, la inmutabilidad del identificador y la correspondencia entre errores de aplicación y respuestas HTTP.
- El documento debe referenciar decisiones y casos de aceptación implementados; no reemplaza el endpoint ni sus pruebas.

**Entregable:** Endpoint REST de eliminación y registro breve de decisiones de diseño sustentado en las pruebas de DeleteOrderService y deleteOrderHandler.

<details>
<summary>Pistas de conocimiento</summary>

- Considera las implicaciones de eliminar datos en DynamoDB y cómo afectaría a la consistencia del sistema.
- Evalúa las ventajas y desventajas de mantener un registro de ordenes eliminadas.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es una orden y cuáles son sus atributos?
- **paraQueSirve**: ¿Para qué sirve cada endpoint implementado en el reto?
- **comoSeUsa**: ¿Cómo se usan los endpoints para crear, leer, actualizar y eliminar ordenes?
- **erroresComunes**: ¿Cuáles son los errores comunes al interactuar con los endpoints y cómo se manejan?
- **queDecisionesImplica**: ¿Qué decisiones de diseño se tomaron durante el reto y por qué?

## Criterios de Evaluacion

- Configuración correcta del entorno de desarrollo con Terraform.
- Implementación de endpoint para crear ordenes con validación de datos.
- Implementación de endpoints para leer y actualizar ordenes con manejo de errores.
- Implementación de endpoint para eliminar ordenes y toma de decisiones de diseño informadas.

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración inicial y creación de ordenes | Validación y orquestación de creación de órdenes | — | Una petición POST /orders válida crea una orden con estado PENDING y responde 201 con la orden persistida.; Una orden con datos inválidos responde 400 y no ejecuta ninguna escritura en DynamoDB.; Un orderId duplicado responde 409 y conserva intacta la orden original.; El repositorio utiliza escrituras condicionales y sus pruebas aíslan al cliente de DynamoDB. | `app/src/acceptance/f1.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración inicial y creación de ordenes | Persistencia DynamoDB, mapeo y escrituras condicionales | `app/src/infrastructure/dynamodb/dynamo-order.repository.ts:DynamoOrderRepository` | Una petición POST /orders válida crea una orden con estado PENDING y responde 201 con la orden persistida.; Una orden con datos inválidos responde 400 y no ejecuta ninguna escritura en DynamoDB.; Un orderId duplicado responde 409 y conserva intacta la orden original.; El repositorio utiliza escrituras condicionales y sus pruebas aíslan al cliente de DynamoDB. | `app/src/acceptance/f1.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración inicial y creación de ordenes | Adaptación HTTP con Express | — | Una petición POST /orders válida crea una orden con estado PENDING y responde 201 con la orden persistida.; Una orden con datos inválidos responde 400 y no ejecuta ninguna escritura en DynamoDB.; Un orderId duplicado responde 409 y conserva intacta la orden original.; El repositorio utiliza escrituras condicionales y sus pruebas aíslan al cliente de DynamoDB. | `app/src/acceptance/f1.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración inicial y creación de ordenes | Mapeo centralizado y seguro de errores HTTP | — | Una petición POST /orders válida crea una orden con estado PENDING y responde 201 con la orden persistida.; Una orden con datos inválidos responde 400 y no ejecuta ninguna escritura en DynamoDB.; Un orderId duplicado responde 409 y conserva intacta la orden original.; El repositorio utiliza escrituras condicionales y sus pruebas aíslan al cliente de DynamoDB. | `app/src/acceptance/f1.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Lectura y actualización de ordenes | Consulta de órdenes y tratamiento de ausencia | — | GET /orders/{orderId} responde 200 con una orden existente y 404 cuando el identificador no existe.; PATCH /orders/{orderId} actualiza únicamente campos permitidos y responde 200 con la orden resultante.; Una actualización vacía, con campos inmutables o con valores inválidos responde 400 sin escribir en DynamoDB.; Actualizar una orden inexistente responde 404 y nunca realiza un upsert. | — | — |
| f2 — Lectura y actualización de ordenes | Exposición de consultas mediante Express | — | GET /orders/{orderId} responde 200 con una orden existente y 404 cuando el identificador no existe.; PATCH /orders/{orderId} actualiza únicamente campos permitidos y responde 200 con la orden resultante.; Una actualización vacía, con campos inmutables o con valores inválidos responde 400 sin escribir en DynamoDB.; Actualizar una orden inexistente responde 404 y nunca realiza un upsert. | — | — |
| f2 — Lectura y actualización de ordenes | Actualización parcial e inmutabilidad de órdenes | — | GET /orders/{orderId} responde 200 con una orden existente y 404 cuando el identificador no existe.; PATCH /orders/{orderId} actualiza únicamente campos permitidos y responde 200 con la orden resultante.; Una actualización vacía, con campos inmutables o con valores inválidos responde 400 sin escribir en DynamoDB.; Actualizar una orden inexistente responde 404 y nunca realiza un upsert. | — | — |
| f2 — Lectura y actualización de ordenes | Adaptación de actualizaciones parciales con Express | — | GET /orders/{orderId} responde 200 con una orden existente y 404 cuando el identificador no existe.; PATCH /orders/{orderId} actualiza únicamente campos permitidos y responde 200 con la orden resultante.; Una actualización vacía, con campos inmutables o con valores inválidos responde 400 sin escribir en DynamoDB.; Actualizar una orden inexistente responde 404 y nunca realiza un upsert. | — | — |
| f3 — Eliminación de ordenes y decisiones de diseño | Borrado condicional y semántica de idempotencia | — | DELETE /orders/{orderId} elimina una orden existente y responde 204 sin cuerpo.; Eliminar una orden inexistente responde 404 y no ejecuta un borrado incondicional.; Un identificador inválido responde 400 sin invocar al repositorio.; El registro de decisiones justifica el borrado condicional, la respuesta ante borrados repetidos y el mapeo de errores con referencias a los casos de aceptación. | — | — |
| f3 — Eliminación de ordenes y decisiones de diseño | Exposición del borrado y respuestas HTTP sin contenido | — | DELETE /orders/{orderId} elimina una orden existente y responde 204 sin cuerpo.; Eliminar una orden inexistente responde 404 y no ejecuta un borrado incondicional.; Un identificador inválido responde 400 sin invocar al repositorio.; El registro de decisiones justifica el borrado condicional, la respuesta ante borrados repetidos y el mapeo de errores con referencias a los casos de aceptación. | — | — |

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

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

## Verificacion

Ejecuta este comando; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar codigo:

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
