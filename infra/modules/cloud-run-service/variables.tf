variable "project_id" {
  description = "GCP project the service runs in."
  type        = string
}

variable "region" {
  description = "Region the service runs in."
  type        = string
}

variable "name" {
  description = "Service name, e.g. web-dev. Also the prefix of its runtime service account."
  type        = string
}

variable "deployer_service_account_email" {
  description = "Service account GitHub Actions deploys as. It is allowed to run new revisions as this service's runtime account."
  type        = string
}

variable "max_instances" {
  description = "Upper limit on instances, which caps cost."
  type        = number
}
