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