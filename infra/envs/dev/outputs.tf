output "url" {
  description = "Public URL of this environment."
  value       = module.web.url
}

output "service_name" {
  description = "Cloud Run service GitHub Actions deploys to."
  value       = module.web.service_name
}
