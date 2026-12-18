variable "project_id" {
  description = "GCP project ID. All environments share one project for now."
  type        = string

  validation {
    condition     = length(var.project_id) > 0
    error_message = "Set project_id in terraform.tfvars once the GCP project exists."
  }
}

variable "region" {
  description = "Region for every resource."
  type        = string
}
