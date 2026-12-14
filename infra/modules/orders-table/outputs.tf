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