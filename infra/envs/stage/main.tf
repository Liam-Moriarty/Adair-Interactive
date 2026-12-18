# Created by ../../shared, which must be applied first.
data "google_service_account" "deployer" {
  account_id = "github-deployer"
}

module "web" {
  source = "../../modules/cloud-run-service"

  project_id                     = var.project_id
  region                         = var.region
  name                           = "web-stage"
  deployer_service_account_email = data.google_service_account.deployer.email
  max_instances                  = 2
}
