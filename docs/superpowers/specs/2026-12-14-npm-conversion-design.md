# npm conversion design

## Intent

Re-create the pnpm React TypeScript monorepo template with npm as the package
manager. Everything else (React 19, Vite 8, TypeScript 7, Tailwind 4,
Turborepo, Husky hooks, Changesets, CI/CD workflows, planning docs, landing
guide) stays the same.

## Goals

- A separate copy in `Documents/npm-react-ts-monorepo`, fresh git history, no
  remote (the owner creates the GitHub repo and adds the remote).
- npm workspaces replace `pnpm-workspace.yaml`; `package-lock.json` replaces
  `pnpm-lock.yaml`; `packageManager` is `npm@11.20.0`.
- Every pnpm command in hooks, CI, README, CLAUDE.md, docs and the landing
  page becomes its npm equivalent.
- `npm install` and `npm run precheck` pass.

## Non-goals

- No dependency upgrades, no new tooling, no changes to the pnpm original.

## Constraints and consequences

- npm has no catalog: shared versions are written into each `package.json`
  with the same range the catalog used. Keeping them matched is a convention
  documented in CLAUDE.md.
- `workspace:*` / `workspace:^` become `"*"`.
- `.npmrc` `auto-install-peers` is dropped (npm installs peers by default).
- The eslint config's TypeScript 6 must stay separate from the apps'
  TypeScript 7; verified by a real lint run.
- The "pnpm pinned to 10" gotcha is removed; Dependabot reads npm lockfiles.

## Approaches

1. **Separate copy (picked):** leaves the pnpm template intact.
2. Convert this repo on a branch: rejected, the owner wants both templates.

## Command mapping

| pnpm                             | npm                            |
| -------------------------------- | ------------------------------ |
| `pnpm install`                   | `npm install` (`npm ci` in CI) |
| `pnpm <script>`                  | `npm run <script>`             |
| `pnpm <bin>` (commitlint, turbo) | `npx <bin>`                    |
| `pnpm --filter web exec <cmd>`   | `npm exec -w web -- <cmd>`     |
| `pnpm --filter web add <pkg>`    | `npm install <pkg> -w web`     |
| `pnpm-lock.yaml`                 | `package-lock.json`            |
