# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de CRUD de ordenes en DynamoDB**.

| | |
|---|---|
| Tema | CRUD de ordenes sobre DynamoDB |
| Nivel | advanced-l2 |
| Chapter | Backend |
| Especialidad | Node |
| Stack | TypeScript 5.7 / Express 4 |
| Patron arquitectonico | arquitectura hexagonal por casos de uso con adaptadores HTTP Express y persistencia DynamoDB |
| Tiempo estimado | 8 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`
- `Express como framework (vinculante: no mezcles otro framework del mismo ecosistema)`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @aws-sdk/client-dynamodb 3.1190.0
- @aws-sdk/lib-dynamodb 3.1190.0
- @types/supertest 7.2.1
- dotenv 18.0.10
- express 4.22.3
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración inicial y creación de ordenes**: Entorno de desarrollo configurado y endpoint REST para crear ordenes.
- **Fase 2 — Lectura y actualización de ordenes**: Endpoints REST para leer y actualizar ordenes en DynamoDB.
- **Fase 3 — Eliminación de ordenes y decisiones de diseño**: Endpoint REST de eliminación y registro breve de decisiones de diseño sustentado en las pruebas de DeleteOrderService y deleteOrderHandler.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `app/src/infrastructure/dynamodb/dynamo-order.repository.ts` — La pieza p2 (fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).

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

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Referencias colgando (6)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `app/src/interfaces/http/handlers/create-order.handler.ts` — `Response.status`
      Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/interfaces/http/handlers/get-order.handler.ts` — `Response.status`
      Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/interfaces/http/handlers/update-order.handler.ts` — `Response.status`
      Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/interfaces/http/handlers/delete-order.handler.ts` — `Response.status`
      Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/interfaces/http/order.routes.ts` — `Response.status`
      Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/app.ts` — `Response.status`
      Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (37)

- `app/package.json`
- `app/tsconfig.json`
- `app/src/domain/order.model.ts`
- `app/src/domain/order.errors.ts`
- `app/src/domain/order.repository.ts`
- `app/src/application/create-order/create-order.port.ts`
- `app/src/application/get-order/get-order.port.ts`
- `app/src/application/update-order/update-order.port.ts`
- `app/src/infrastructure/dynamodb/dynamo-order.repository.ts`
- `app/src/acceptance/f1.test.ts`
- `app/src/application/delete-order/delete-order.port.ts`
- `app/src/interfaces/http/order.http.dto.ts`
- `app/src/interfaces/http/http-error-mapper.port.ts`
- `app/src/interfaces/http/handlers/create-order.handler.ts`
- `app/src/interfaces/http/handlers/get-order.handler.ts`
- `app/src/interfaces/http/handlers/update-order.handler.ts`
- `app/src/interfaces/http/handlers/delete-order.handler.ts`
- `app/src/interfaces/http/order.routes.ts`
- `app/src/infrastructure/config/app.config.ts`
- `app/src/main.ts`
- `app/src/app.ts`
- `app/src/server.ts`
- `infra/versions.tf`
- `infra/providers.tf`
- `infra/variables.tf`
- `infra/modules/orders-table/variables.tf`
- `infra/modules/orders-table/main.tf`
- `infra/modules/orders-table/iam.tf`
- `infra/modules/orders-table/outputs.tf`
- `infra/terraform.tfvars`
- `infra/README.md`
- `infra/environments/dev/terraform.tfvars`
- `infra/main.tf`
- `infra/outputs.tf`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/dynamodb/create-tables.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `app` (presente)
- `app/src/domain` (presente)
- `app/src/application/create-order` (presente)
- `app/src/application/get-order` (presente)
- `app/src/application/update-order` (presente)
- `app/src/application/delete-order` (presente)
- `app/src/infrastructure/config` (presente)
- `app/src/infrastructure/dynamodb` (presente)
- `app/src/interfaces/http/handlers` (presente)
- `app/src` (presente)
- `infra` (presente)
- `infra/modules/orders-table` (presente)
- `infra/.` (ausente)

## Verificacion

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **arquitectura hexagonal por casos de uso con adaptadores HTTP Express y persistencia DynamoDB**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Backend, Especialidad Desarrollador, Tecnología Node, Advanced L2
- Brecha que el reto ataca: CRUD de ordenes en DynamoDB expuesto por una API REST (corrida e2e c2-3)
- Mision: Persistir y consultar ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
