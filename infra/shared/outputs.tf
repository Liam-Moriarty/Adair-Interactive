# Copy these into the GitHub repository's Actions variables.

output "workload_identity_provider" {
  description = "GitHub variable GCP_WORKLOAD_IDENTITY_PROVIDER."
  value       = module.github_deploy.workload_identity_provider
}

output "deployer_service_account_email" {
  description = "GitHub variable GCP_DEPLOYER_SERVICE_ACCOUNT."
  value       = module.github_deploy.deployer_service_account_email
}

output "image_base" {
  description = "GitHub variable GCP_IMAGE_BASE."
  value       = module.images.image_base
}
