# Docker Compose Builder Web - Agent Configuration

## Root Configuration

Inherits all behavior from `/AGENTS.md` at the monorepo root. Local rules extend or override the root file for this repository.

## Project Context

This repository contains the web tool that generates Docker Compose configurations for HagiCode deployments.

## Working Directory

Run commands from `repos/docker-compose-builder-web/`.

## Key Commands

```bash
pnpm install
pnpm run dev
pnpm run build
pnpm run test
pnpm run test:ui
pnpm run test:verify          # snapshot verification tests (__verify__)
pnpm run test:static-output   # build + check root and subpath static output (CI gate)
pnpm run type-check
pnpm run lint
pnpm run i18n:check           # hagi18n audit + doctor + generated-resource check
```

`pnpm install` sets `core.hooksPath` to `.githooks`; its `pre-commit` runs `scripts/check-registry-neutrality.mjs`, so a lockfile with a local-mirror tarball (a local `pnpm install` can write one) cannot be committed. Run `pnpm run check:registry` to check by hand.

Requires Node.js `>=24`. `dev`, `build`, and `test` run `prepare:i18n` first. Testing details: `TESTING.md`; i18n workflow: `docs/i18n-hagi18n.md`.

## Key Paths

- `src/components/`: UI and interaction components
- `src/lib/docker-compose/`: generator, validation, defaults, and core types
- `src/lib/docker-compose/__tests__/`: unit, BDD, and snapshot coverage
- `src/i18n/locales/<locale>/<namespace>.yml`: i18n source of truth (hagi18n, `hagi18n.yaml`); `src/i18n/generated-locales/` is generated JSON, never hand-edit
- `src/services/clarityService.ts`: consent gate for Microsoft Clarity (session replay), which the shared `CookieConsent` popup does not know; it also adds Clarity to the popup details. Never load an analytics SDK outside a consent gate
- `src/lib/link-policy.ts`: `rel` for external links, a thin wrapper over `classifyLink`/`getLinkRel` from `@hagicode/hagilight-core/links` (used by `Header/NavigationLinks.tsx`)
- `src/__tests__/`: hydration integration tests
- `src/rss-feed.ts`: RSS feed content callback used by `hagilight()`; `/rss.xml` is always the English feed
- `src/components/SiteChrome.astro`: hagilight default Footer + PromotoBanner (footer is pre-rendered per locale; keep exactly one live `<footer>`)
- `scripts/`: repo-level helpers (`check-static-output.mjs` verifies the built Astro output)
- `verify.config.json`: snapshot-verification settings for `pnpm run test:verify` (the `__verify__` directory and the timestamp scrubber); see `TESTING.md`
- `.github/workflows/deploy-gh-pages.yml`: on push to `main`, builds and publishes `dist/` plus `.github/gh-pages/esa.jsonc` to `gh-pages` (`builder.hagicode.com`); this workflow is the only supported production publication path
- `.gitea/workflows/sync-main.yml`: NAS job that keeps GitHub's `main` following the NAS `main` (fast-forward only); the `gh-pages` branch is GitHub-only and is left alone

## Agent Guidelines

- Keep generation and validation logic in `src/lib/docker-compose/`, not embedded inside view components.
- Preserve the repo's i18n flow for all user-facing strings.
- Treat generated YAML behavior as contract-like: update tests or snapshots when behavior changes intentionally.
- Keep `@hagicode/hagilight` and `@hagicode/hagilight-core` on the same exact version; do not re-add inline analytics scripts or a hand-maintained `public/robots.txt` (hagilight generates robots and the sitemap index).
- CI (`.github/workflows/ci.yml`, on PRs) runs `pnpm install`, `pnpm run check:registry`, snapshot-file check, `pnpm run build`, `pnpm run test:static-output`, `pnpm test`, and a guard that bans Azure ACR tokens in `src`/READMEs; keep those passing.
- Prefer composable UI changes on top of the existing React, Tailwind, and shadcn-style patterns.
- Shared UI controls come from `@hagicode/ui` (pinned to an exact version in `package.json`). House tweaks go in thin wrappers under `src/components/ui/` (as `button`, `input` and `label` do), not in re-added shadcn primitives that the package already provides.
- Workflow form `local-hub-source` (see `hagi:repo-workflow`): commit on `main` and `git push origin main` to the NAS, which relays to GitHub. Never push to the GitHub remote directly, and never force-push.

## References

- `README.md`
- `src/lib/docker-compose/`

## Package management

- The repository uses pnpm, pinned in `package.json` `packageManager`. Run `corepack enable` once, then `pnpm install`. `pnpm-lock.yaml` is the only lockfile; do not commit `package-lock.json`.
- Settings live in `pnpm-workspace.yaml`. `allowBuilds` lists the dependencies whose install scripts may run (reviewed individually, `false` means reviewed and denied); review any new dependency that has an install script and add it there.
- A local registry mirror belongs in `~/.npmrc` only. Never commit a `registry=` line or a mirror URL; `pnpm run check:registry` (also run in CI) fails on any non-`registry.npmjs.org` `tarball` in the lockfile and on mirror hosts in tracked files.
- Undeclared imports fail under pnpm's strict layout: declare the package instead of hoisting it.
