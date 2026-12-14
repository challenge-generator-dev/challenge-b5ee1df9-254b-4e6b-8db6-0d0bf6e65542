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