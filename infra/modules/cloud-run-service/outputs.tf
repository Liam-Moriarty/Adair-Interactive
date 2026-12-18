output "url" {
  description = "Public URL of the service."
  value       = google_cloud_run_v2_service.this.uri
}

output "service_name" {
  description = "Name to pass to `gcloud run deploy`."
  value       = google_cloud_run_v2_service.this.name
}

output "runtime_service_account_email" {
  description = "Identity the container runs as."
  value       = google_service_account.runtime.email
}
