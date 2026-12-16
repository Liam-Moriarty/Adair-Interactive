# npm React TypeScript monorepo template

A starting point for React apps that need a real toolchain from day one: a
npm and Turborepo monorepo with React 19, Next.js 16, TypeScript 7, Tailwind
CSS 4, shadcn/ui and Vitest 5, shared lint and TypeScript configs, git hooks that enforce
conventional commits, Changesets, and GitHub Actions for CI, pull request
previews and per-branch deploys.

It also comes with a process: six planning docs to fill in before anyone builds
anything, and a [`CLAUDE.md`](CLAUDE.md) that keeps AI-assisted work sized to
what the project actually needs.

## Before you write any code

1. **Fill in the six planning docs** in [`docs/`](docs/README.md) and get them
   approved: product requirements, technical requirements, app flow, design
   brief, database schema and implementation plan. Building starts when all six
   are approved.
2. **Set the project stage** at the top of [`CLAUDE.md`](CLAUDE.md):
   Prototype, MVP or Production. It decides how much engineering rigour
   applies, for people and for Claude.
3. **Work through [Setting up a new project](#setting-up-a-new-project)**
   below.

## Requirements

- **Node.js 26**, pinned in [`.nvmrc`](.nvmrc). With nvm: `nvm install` then
  `nvm use`.
- **npm 11**, which comes with Node 26. The version used to create the
  lockfile is recorded in the `packageManager` field of `package.json`.

## Quick start

```sh
git clone <your-repo-url> my-app
cd my-app
nvm use
npm install   # also installs the git hooks
npm run dev       # web app on http://localhost:3000
```

The app opens on the Sites page of the Adair Interactive client portal
prototype, which runs on invented sample data.

## Setting up a new project

- [ ] Fill in and approve the six docs in [`docs/`](docs/README.md).
- [ ] Set the stage line in [`CLAUDE.md`](CLAUDE.md).
- [ ] Rename the root package in `package.json` (it's still
      `with-vite-react`).
- [x] Replace the template's guide page in `apps/web`.
- [ ] Replace the sample `Header` and `Counter` components in `packages/ui`,
      with their tests.
- [ ] Put local settings in `apps/web/.env.local` (git-ignored). See
      [Environment variables](#environment-variables).
- [ ] For pull request previews, add the repository secrets `VERCEL_TOKEN`,
      `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. Without them the preview job
      builds and skips the deploy. Dependabot PRs always skip it.
- [ ] For the CD workflows, create the GitHub environments `development`,
      `staging` and `production`. Add the repository variables `DEV_URL`,
      `STAGE_URL`, `PROD_URL` and the repository secrets `DEV_API_URL`,
      `STAGE_API_URL`, `PROD_API_URL`. Give `production` required reviewers.
- [ ] Pick a deploy target in each `cd-*.yml` workflow. Until you uncomment
      one of the options, they build and print success but deploy nothing.
- [ ] Let the release workflow open pull requests: Settings → Actions →
      General → Workflow permissions → allow GitHub Actions to create and
      approve pull requests.
- [ ] Protect `main` and require the CI check to pass. Create `dev` and
      `stage` branches if you use them.
- [ ] Turn on secret scanning and push protection in the repository's
      security settings.

## What's inside

```text
.
├── apps/
│   ├── web/                 Next.js 16 (App Router) + Tailwind CSS 4 + shadcn/ui
│   └── server/              placeholder, not a workspace package yet
├── packages/
│   ├── ui/                  @repo/ui: shared React components
│   ├── eslint-config/       @repo/eslint-config: shared ESLint rules
│   └── typescript-config/   @repo/typescript-config: shared tsconfigs
├── docs/                    the six planning docs and a commit cheat sheet
├── .changeset/              Changesets config
├── .github/                 workflows, shared setup action, Dependabot
├── .husky/                  git hooks
├── CLAUDE.md                rules for AI-assisted work in this repo
├── .nvmrc                   Node version, read by every workflow
└── turbo.json               task pipeline
```

| Area         | Tools                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------ |
| Monorepo     | npm workspaces, Turborepo 2                                                                      |
| Frontend     | React 19, Next.js 16 (App Router), shadcn/ui components in `apps/web/src/components/ui`          |
| Styling      | Tailwind CSS 4 with `@tailwindcss/postcss`, configured in CSS (no `tailwind.config.js`)          |
| Language     | TypeScript 7                                                                                     |
| Testing      | Vitest 5, Testing Library, jsdom                                                                 |
| Code quality | ESLint 10 (flat config) with typescript-eslint 8 and react-hooks rules, Prettier 3, EditorConfig |
| Git          | Husky 9, lint-staged, commitlint                                                                 |
| Releases     | Changesets                                                                                       |
| CI/CD        | GitHub Actions, Vercel previews                                                                  |
| Database     | Supabase (planned; added when the first feature needs it)                                        |

## Scripts

Run these from the repository root.

| Command                    | What it does                                                 |
| -------------------------- | ------------------------------------------------------------ |
| `npm run dev`              | Starts every app in dev mode                                 |
| `npm run build`            | Builds everything; typecheck and tests run first             |
| `npm run lint`             | Lints every package                                          |
| `npm run typecheck`        | Type-checks every package                                    |
| `npm run test`             | Runs every package's tests                                   |
| `npm run precheck`         | Lint, typecheck, test and build. Run it before opening a PR. |
| `npm run format`           | Formats the whole repo with Prettier                         |
| `npm run changeset`        | Records a version bump for a package in `packages/`          |
| `npm run version-packages` | Applies changesets (the release workflow normally does this) |

One package or one test file:

```sh
npx turbo run test --filter=web
npm exec -w web -- vitest run src/App.test.tsx
```

Tests sit next to the code as `*.test.ts` or `*.test.tsx` and run in jsdom
with [Testing Library](https://testing-library.com/docs/react-testing-library/intro/).

## Day-to-day workflow

### Branches and deploys

| Event                              | What runs                                                                                                        |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Pull request into `main`           | CI (install, lint, typecheck, build, test) and a Vercel preview                                                  |
| Pull request into `dev` or `stage` | Vercel preview                                                                                                   |
| Push to `dev`                      | CD — Dev: checks, build, deploy step                                                                             |
| Push to `stage`                    | CD — Stage: checks, then deploy step                                                                             |
| Push to `main`                     | CI; CD — Production (checks, then deploy after approval); Release (opens the version PR if there are changesets) |
| Every week                         | Dependabot: one PR for minor and patch updates, one per major, one for GitHub Actions                            |

### Commits

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org)
and commitlint rejects anything else:

```text
type(optional-scope): subject in lowercase
```

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`,
  `ci`, `chore`, `revert`, `wip`.
- Start the subject with a lowercase word, acronyms included:
  `ci: fix the release step`, not `fix: CI release step`.
- Header up to 100 characters, no full stop at the end.

### Git hooks

| Hook            | What it does                                                            |
| --------------- | ----------------------------------------------------------------------- |
| `pre-commit`    | lint-staged: ESLint and Prettier on staged files                        |
| `commit-msg`    | commitlint checks the message                                           |
| `pre-push`      | Tests and typecheck for everything not yet pushed, plus dependents      |
| `pre-rebase`    | Blocks rebasing while on `main`                                         |
| `post-merge`    | Reinstalls dependencies if `package-lock.json` changed                  |
| `post-checkout` | Reinstalls dependencies if `package-lock.json` changed between branches |

### Versioning packages

Packages in `packages/` are versioned with Changesets; `web` isn't. After
changing a package, run `npm run changeset`, describe the change, and commit the
generated file. When it reaches `main`, the release workflow opens a
`chore: release packages` pull request that bumps the versions.

## Environment variables

- Local values go in `apps/web/.env.local`, which git ignores. Read them in
  code with `process.env.NEXT_PUBLIC_*`.
- **Anything prefixed `NEXT_PUBLIC_` is built into the browser bundle and is
  public.** Never put a secret in one; secrets belong in server-side code.
- The CD workflows pass `NEXT_PUBLIC_APP_ENV` and `NEXT_PUBLIC_API_URL` to the build.
- Turborepo runs tasks in strict env mode. A variable that isn't `NEXT_PUBLIC_*` must
  be listed in `turbo.json` (`env` or `globalEnv`), or the build won't see it.

### Simpro UAT test data (optional)

The app runs on invented data. To show a client's sites and training from Simpro
UAT instead, read only, copy `apps/web/.env.example` to `apps/web/.env.local`,
fill it in and restart `npm run dev`. A banner says it is on. The first load
takes a minute or two, then the answers stay in memory for 12 hours. Builds ignore
these settings, because there is no sign-in yet.

## Dependency versions

npm has no version catalog, so any dependency used by more than one package
is written with the same version range in each `package.json`. Keep them
matched: to upgrade React, TypeScript, Vitest or ESLint, change the range
in every package that lists it and run `npm install`. Dependabot's grouped
minor and patch PR updates them together.

The root `package.json` has an `overrides` entry that makes `ts-api-utils`
inside `@repo/eslint-config` use TypeScript 6. Without it npm hoists
`ts-api-utils` to the root, where it finds TypeScript 7 and ESLint crashes.

## Changing the shared UI package

`@repo/ui` ships as source. Its `exports` point at `.ts` and `.tsx` files,
`web` depends on it as `"*"` (npm links workspace packages), and Next.js compiles it as part of the app (`transpilePackages` in
`apps/web/next.config.ts`). So
there's no build step, and edits in `packages/ui` show up in `web` straight
away.

To add a component, create it in `packages/ui/components/` with a test next
to it, and export it from `components/index.ts`. A change there can break
`web`, which is why `pre-push` and CI check both.

Components are styled with Tailwind classes. Tailwind only generates the
classes it finds in the files it scans, and it skips `node_modules`, where
`web` links `@repo/ui`. So [`apps/web/src/app/globals.css`](apps/web/src/app/globals.css)
points it at the package source:

```css
@import 'tailwindcss';
@source '../../../../packages/ui';
```

A new app that uses `@repo/ui` needs the same two lines, or the components
render unstyled. Colours, fonts and other design tokens live in that file: the
values in `:root`, mapped to Tailwind utilities in the `@theme inline` block;
see the [design brief](docs/04-design-brief.md). The
sample components use those tokens too (`bg-surface`, `border-primary`,
`font-display`), so an app that uses them defines the same token names.

### shadcn/ui

`apps/web` is set up for [shadcn/ui](https://ui.shadcn.com) (Base UI
primitives, config in `apps/web/components.json`). Components are copied into
`apps/web/src/components/ui` as source you own; `Button` is there already.
Add another from `apps/web`:

```sh
cd apps/web
npx shadcn@latest add card
```

The shadcn colour tokens (`--primary`, `--muted-foreground`, `--border` and
the rest) are the same ones the page uses, so a new component picks up the
theme without extra CSS. If the CLI fails while installing packages, install
the ones it names from the repo root with `npm install -w web <packages>` and
run it again.

## Adding Supabase

Supabase is the planned database and auth provider. It isn't installed yet;
add it when the first feature needs it, following
[`docs/05-database-schema.md`](docs/05-database-schema.md):

- Install `@supabase/supabase-js` in `apps/web` and create the client in a
  single module.
- Put `NEXT_PUBLIC_SUPABASE_URL` and the publishable (anon) key in `.env.local`. The
  `service_role` / secret key never goes in a `NEXT_PUBLIC_` variable or in
  `apps/web`.
- Keep schema changes as SQL migrations in `supabase/migrations/`, with
  row-level security on every table.

[`CLAUDE.md`](CLAUDE.md) has the full list of rules.

## Working with Claude Code

[`CLAUDE.md`](CLAUDE.md) tells Claude how to work here. It covers the project
stage, simplicity rules (KISS, YAGNI, rule of three), a security baseline
that applies at every stage, and the extra checklists for MVP and Production.
Claude reads the planning docs before building a feature and stops to ask when
one is missing or unapproved. Keep the stage line current.

## Known limitations

- npm hoists dependencies to the root `node_modules`, so code can import a
  package it never declared and it will still work locally. Declare every
  import in that package's own `package.json`.
- `apps/server` is an empty placeholder.
