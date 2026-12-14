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