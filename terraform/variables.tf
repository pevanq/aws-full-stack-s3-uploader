variable "project_name" {
  description = "Project name used in resource naming"
  type        = string
  default     = "s3-uploader"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "prod"
}

variable "aws_region" {
  description = "AWS region for all resources"
  type        = string
  default     = "ap-northeast-1"
}

variable "aws_profile" {
  description = "Optional AWS CLI profile name to use"
  type        = string
  default     = ""
}

variable "random_suffix_bytes" {
  description = "Byte length for the random suffix used in resource names"
  type        = number
  default     = 4

  validation {
    condition     = var.random_suffix_bytes >= 2 && var.random_suffix_bytes <= 8
    error_message = "random_suffix_bytes must be between 2 and 8."
  }
}

variable "s3_force_destroy" {
  description = "Whether to force destroy the S3 bucket (deletes all objects and versions on destroy)"
  type        = bool
  default     = false
}
