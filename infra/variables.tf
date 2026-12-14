variable "aws_region" {
  description = "Región de AWS donde se aprovisionan la tabla de pedidos y la política de acceso. Debe coincidir con la región configurada por el proveedor."
  type        = string
  default     = "us-east-1"

  validation {
    condition     = can(regex("^[a-z]{2}(-[a-z]+)+-[0-9]$", var.aws_region))
    error_message = "aws_region debe tener el formato de una región válida de AWS, por ejemplo us-east-1."
  }
}

variable "project_name" {
  description = "Nombre corto del proyecto. Se utiliza como prefijo de los recursos y como etiqueta común para facilitar su identificación."
  type        = string
  default     = "orders-crud"

  validation {
    condition = (
      length(var.project_name) >= 3 &&
      length(var.project_name) <= 32 &&
      can(regex("^[a-z0-9][a-z0-9-]*[a-z0-9]$", var.project_name))
    )
    error_message = "project_name debe tener entre 3 y 32 caracteres y contener solo minúsculas, números y guiones, sin comenzar ni terminar en guion."
  }
}

variable "environment" {
  description = "Nombre del entorno de despliegue. Forma parte del nombre de los recursos y se propaga a sus etiquetas."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "qa", "staging", "prod"], var.environment)
    error_message = "environment debe ser uno de los valores permitidos: dev, qa, staging o prod."
  }
}

variable "table_name" {
  description = "Nombre completo opcional para la tabla DynamoDB. Si se omite, el módulo construye un nombre con el proyecto, el entorno y el sufijo orders."
  type        = string
  default     = null

  validation {
    condition = var.table_name == null ? true : (
      length(var.table_name) >= 3 &&
      length(var.table_name) <= 255 &&
      can(regex("^[A-Za-z0-9_.-]+$", var.table_name))
    )
    error_message = "table_name debe tener entre 3 y 255 caracteres y solo puede contener letras, números, puntos, guiones y guiones bajos."
  }
}

variable "tags" {
  description = "Etiquetas adicionales que se combinan con las etiquetas estándar del proyecto. No deben incluir credenciales ni información sensible."
  type        = map(string)
  default     = {}
}

variable "enable_point_in_time_recovery" {
  description = "Indica si DynamoDB debe conservar copias de recuperación continua para restaurar la tabla a un instante anterior."
  type        = bool
  default     = true
}

variable "enable_server_side_encryption" {
  description = "Indica si la tabla debe mantener cifrado del lado del servidor. Se recomienda conservarlo activo en todos los entornos."
  type        = bool
  default     = true
}

variable "enable_deletion_protection" {
  description = "Protege la tabla contra eliminaciones accidentales. Puede desactivarse en entornos efímeros de desarrollo para facilitar su limpieza."
  type        = bool
  default     = false
}