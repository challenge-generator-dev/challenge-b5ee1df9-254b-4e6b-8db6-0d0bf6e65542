variable "project_name" {
  description = "Nombre del proyecto propietario de la tabla. Se usa para construir nombres deterministas y etiquetar los recursos del módulo."
  type        = string
  default     = "orders-crud"

  validation {
    condition = (
      length(var.project_name) >= 3 &&
      length(var.project_name) <= 32 &&
      can(regex("^[a-z0-9][a-z0-9-]*[a-z0-9]$", var.project_name))
    )
    error_message = "project_name debe tener entre 3 y 32 caracteres, usar minúsculas, números o guiones, y no puede iniciar ni terminar con guion."
  }
}

variable "environment" {
  description = "Entorno lógico en el que se crea la tabla. Forma parte del prefijo de nombres y de las etiquetas estándar."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "qa", "staging", "prod"], var.environment)
    error_message = "environment debe ser dev, qa, staging o prod."
  }
}

variable "table_name" {
  description = "Nombre completo opcional de la tabla. Cuando es null se utiliza el prefijo del módulo seguido del sufijo orders."
  type        = string
  default     = null

  validation {
    condition = var.table_name == null ? true : (
      length(var.table_name) >= 3 &&
      length(var.table_name) <= 255 &&
      can(regex("^[A-Za-z0-9_.-]+$", var.table_name))
    )
    error_message = "table_name debe cumplir las reglas de nombres de DynamoDB: entre 3 y 255 caracteres y solo letras, números, puntos, guiones o guiones bajos."
  }
}

variable "tags" {
  description = "Mapa de etiquetas adicionales para la tabla y la política IAM. Las etiquetas estándar del módulo se combinan con estos valores."
  type        = map(string)
  default     = {}
}

variable "enable_point_in_time_recovery" {
  description = "Activa la recuperación a un punto en el tiempo de DynamoDB para proteger los pedidos ante escrituras o eliminaciones incorrectas."
  type        = bool
  default     = true
}

variable "enable_server_side_encryption" {
  description = "Activa el cifrado en reposo de la tabla mediante el cifrado administrado por DynamoDB."
  type        = bool
  default     = true
}

variable "enable_deletion_protection" {
  description = "Impide eliminar la tabla mientras la protección esté activa. En desarrollo puede mantenerse desactivada para facilitar la destrucción del entorno."
  type        = bool
  default     = false
}