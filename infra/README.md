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