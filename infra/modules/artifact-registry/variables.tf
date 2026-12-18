variable "project_id" {
  description = "GCP project the repository lives in."
  type        = string
}

variable "region" {
  description = "Region the repository lives in."
  type        = string
}

variable "repository_id" {
  description = "Repository name, e.g. web."
  type        = string
}

variable "writer_service_account_email" {
  description = "Service account allowed to push images."
  type        = string
}
