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