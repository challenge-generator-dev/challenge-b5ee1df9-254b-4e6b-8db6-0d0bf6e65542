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