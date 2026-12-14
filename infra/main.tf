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