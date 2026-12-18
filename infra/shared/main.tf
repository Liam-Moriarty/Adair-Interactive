# Resources every environment uses. Apply this before any environment.

locals {
  github_repository = "Liam-Moriarty/Adair-Interactive"
}

resource "google_project_service" "apis" {
  for_each = toset([
    "artifactregistry.googleapis.com",
    "iam.googleapis.com",
    "iamcredentials.googleapis.com",
    "run.googleapis.com",
    "sts.googleapis.com",
  ])

  service = each.value
  # Turning an API off can break resources outside this config.
  disable_on_destroy = false
}

module "github_deploy" {
  source = "../modules/github-deploy"

  project_id        = var.project_id
  github_repository = local.github_repository
  deploy_branches   = ["dev", "stage", "main"]

  depends_on = [google_project_service.apis]
}

# One repository for all environments: an image is built once per commit and
# the same image moves from dev to stage to main.
module "images" {
  source = "../modules/artifact-registry"

  project_id                   = var.project_id
  region                       = var.region
  repository_id                = "web"
  writer_service_account_email = module.github_deploy.deployer_service_account_email

  depends_on = [google_project_service.apis]
}
