variable "project_id" {
  description = "GCP project GitHub Actions deploys to."
  type        = string
}

variable "github_repository" {
  description = "owner/name of the only repository allowed to deploy. GitHub sends it with this exact casing."
  type        = string
}

variable "deploy_branches" {
  description = "Branches whose workflows may deploy. Pull requests and other branches are refused."
  type        = list(string)
}
