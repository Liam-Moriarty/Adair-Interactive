output "workload_identity_provider" {
  description = "Value for the workload_identity_provider input of google-github-actions/auth."
  value       = google_iam_workload_identity_pool_provider.github.name
}

output "deployer_service_account_email" {
  description = "Value for the service_account input of google-github-actions/auth."
  value       = google_service_account.deployer.email
}
