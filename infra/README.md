# Infrastructure

Terraform for the portal on Google Cloud: the Next.js app runs on Cloud Run in
`australia-southeast1`, with one service per environment.

| Environment | Git branch | Cloud Run service | Terraform folder |
| ----------- | ---------- | ----------------- | ---------------- |
| Development | `dev`      | `web-dev`         | `envs/dev`       |
| Staging     | `stage`    | `web-stage`       | `envs/stage`     |
| Production  | `main`     | `web-main`        | `envs/main`      |

Deployed environments serve invented data only. Real Simpro data works only
under `npm run dev`, and stays that way until the app has sign-in.

## Layout

```
infra/
  modules/
    cloud-run-service/   one Cloud Run service, its runtime account, public access
    artifact-registry/   the Docker repository images are pushed to
    github-deploy/       keyless sign-in for GitHub Actions (Workload Identity)
  shared/                used by every environment; apply first
  envs/dev|stage|main/   one Cloud Run service each
```

Each folder under `shared/` and `envs/` is its own Terraform root with its own
state, so applying `dev` can never change `main`.

## One project for now

All three environments share one GCP project. Names end in the environment so
they don't clash. The catch: access in GCP is mostly per project, so anyone
who can change `dev` can usually change `main` too, and quotas and billing are
shared. Before real users, move each environment to its own project: set a
different `project_id` in that folder's `terraform.tfvars`; the modules don't
change.

## Who owns what

- **Terraform** creates and configures the services.
- **GitHub Actions** builds the image and deploys it to the service for the
  branch it ran on. Terraform ignores the running image, so `terraform apply`
  never rolls a deploy back.

## First-time setup

Needs Terraform 1.10 or later, the `gcloud` CLI, and Owner on the project.

1. Put the project ID in every `terraform.tfvars` (`shared/` and each
   `envs/*/`).
2. Create the state bucket. It is the only thing made outside Terraform,
   because Terraform needs it before it can run:

   ```sh
   gcloud auth application-default login
   gcloud storage buckets create gs://<project_id>-tfstate \
     --project=<project_id> --location=australia-southeast1 \
     --uniform-bucket-level-access --public-access-prevention
   gcloud storage buckets update gs://<project_id>-tfstate --versioning
   ```

3. Apply `shared`, then each environment:

   ```sh
   cd infra/shared
   terraform init -backend-config="bucket=<project_id>-tfstate"
   terraform apply

   cd ../envs/dev     # then stage, then main
   terraform init -backend-config="bucket=<project_id>-tfstate"
   terraform apply
   ```

4. Copy the `shared` outputs into the GitHub repository's Actions variables:
   `GCP_WORKLOAD_IDENTITY_PROVIDER`, `GCP_DEPLOYER_SERVICE_ACCOUNT`,
   `GCP_IMAGE_BASE`. None of them is a secret, and no service account key is
   ever created.

## Not done yet

- A `Dockerfile` for `apps/web` (Next.js `output: 'standalone'`).
- Deploy steps in `cd-dev.yml`, `cd-stage.yml` and `cd-main.yml`.
- Replacing the Vercel PR previews in `preview.yml`.
