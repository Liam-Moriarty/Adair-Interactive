# npm conversion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the copied pnpm monorepo into an npm-workspaces monorepo with identical behaviour.

**Architecture:** npm workspaces (`apps/*`, `packages/*`) + Turborepo; catalog versions inlined per package.

**Tech Stack:** npm 11.20.0, Node 26, Turborepo 2, Husky, Changesets, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-14-npm-conversion-design.md`

## Global Constraints

- `packageManager`: `npm@11.20.0`.
- Inlined versions equal the old catalog ranges exactly.
- No dependency upgrades.

## Review Focus

- typescript-eslint resolving TypeScript 7 instead of 6 → `npm run lint` must pass.
- `@repo/ui` linked as a symlink so Tailwind `@source` still styles it → `npm run build` passes and `node_modules/@repo/ui` is a link.
- Fresh clone with `npm ci` in CI → lockfile committed and in sync.
- Hooks running on Windows Git Bash → commit through husky in Task 4.
- No leftover `pnpm` text outside the spec/plan → grep in Task 3.

---

### Task 1: Workspace manifests and install

**Files:** Modify root `package.json`, `apps/web/package.json`, `packages/*/package.json`. Delete `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `.npmrc`. Create `package-lock.json`.

- [ ] Add `"workspaces": ["apps/*", "packages/*"]`, set `packageManager`, replace `catalog:` with catalog ranges and `workspace:*`/`workspace:^` with `"*"`.
- [ ] Run `npm install`. Expected: exit 0, `node_modules/@repo/ui` is a symlink.
- [ ] Run `npm run precheck`. Expected: lint, typecheck, test, build all pass.

### Task 2: Hooks and CI

**Files:** `.husky/*`, `.github/actions/setup/action.yml`, `.github/workflows/*.yml`, `.prettierignore`, `.github/dependabot.yml`.

- [ ] Hooks: `npx --no -- commitlint`, `npx lint-staged`, `npx turbo ...`, lockfile checks on `package-lock.json` running `npm install`.
- [ ] Setup action: drop `pnpm/action-setup`, `cache: 'npm'`, `npm ci`. Workflows: `pnpm x` → `npm run x` / `npx`.
- [ ] Dependabot `package-ecosystem: npm` stays valid; check.

### Task 3: Docs and landing page

**Files:** `README.md`, `CLAUDE.md`, `docs/02-technical-requirements.md`, `apps/web/index.html`, `apps/web/src/landing/*`, `apps/web/src/App.test.tsx`, `apps/web/src/landing/CopyableCode.test.tsx`.

- [ ] Apply the spec's command mapping; rewrite catalog / pnpm-10 / workspace-protocol notes for npm.
- [ ] `grep -rni pnpm` outside `docs/superpowers` and `node_modules`. Expected: no hits.
- [ ] `npm run precheck`. Expected: pass.

### Task 4: Commit

- [ ] Single initial commit through the hooks: `chore: convert monorepo template from pnpm to npm`.
