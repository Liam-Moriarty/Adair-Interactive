output "image_base" {
  description = "Prefix for image names, e.g. <image_base>/web:<git sha>."
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.this.repository_id}"
}
