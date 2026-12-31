# AGENTS.md

This file is the operating guide for coding agents working in this repository.

## Repository overview

DevToysWeb is a pnpm/Turborepo monorepo for a bilingual developer-tool website.

- `apps/web`: Vite + TanStack Router SPA, prerendered `<head>` per route, served from S3/CloudFront
- `apps/api`: Hono handlers deployed as an AWS Lambda
- `scripts/infra`: AWS CDK application for S3, CloudFront, and Lambda
- `.github/workflows`: production and content-only deployment workflows

Use pnpm from the repository root. The expected runtime is Node.js 26 and the package
manager version is pinned in the root `package.json`.

Workspace packages use the shared `@repo/*` scope. Keep the root project name separate from
workspace package names, and update package-scoped commands, workflow filters, and docs together
when renaming a package.

## Before changing code

1. Read the nearest source files and their callers before editing.
2. Check `git status --short`; preserve unrelated and user-authored changes.
3. Prefer existing feature boundaries and UI primitives over introducing new patterns.
4. Do not edit generated directories: `dist`, `out`, `.turbo`, `cdk.out`,
   `node_modules`, or `*.tsbuildinfo`.

## Working rules

- Keep the standard root script names (`check`, `check:fix`, `format`, `format:check`, `lint`,
  `typecheck`, `test`, `build`, `verify`); GitHub Actions validates through `pnpm verify`.
- Shared lint and format settings live in `configs/oxlint/` and `configs/oxfmt/`; the root
  `oxlint.config.ts` and `oxfmt.config.ts` are the entry points.
- Shared TypeScript settings live in `configs/tsconfig/` (`@repo/typescript-config`); keep
  app-specific paths, includes, and overrides in the consuming `tsconfig.json`.

## Where changes belong

- Tool metadata, paths, groups, and localized names: `apps/web/src/libs/domain/catalog.ts`.
  `category` is only the URL segment and must not change for a published tool; `group` decides
  where the tool is listed (ADR 0012). Set `server: true` when input is sent to `apps/api`.
- Usage guides shown on every tool page: `apps/web/src/libs/domain/tool-guides.ts`
- Retired tool paths: `apps/web/src/libs/domain/legacy-paths.ts`, mirrored by hand in
  `scripts/infra/functions/index-document-rewrite.js` (a test compares the two)
- Framework-free logic shared by several tools: `apps/web/src/libs/domain/`
- One folder per tool interface: `apps/web/src/features/<tool>/`, with `components/`, `hooks/`,
  `functions/` (pure logic and its tests) and an `index.ts`. The `workspace` value on a catalog
  entry is mapped to its component in `apps/web/src/workspaces/registry.ts`; tools without one
  fall back to `features/converter/`
- UI shared by several tools (shell, panes, copy button, send-to menu):
  `apps/web/src/components/`
- Browser-side clients for `apps/api`: `apps/web/src/libs/api/`
- MSW handlers and fixtures for those clients: `apps/web/src/mocks/`
- Shared UI primitives: `apps/web/src/components/ui/`
- Cross-cutting components and hooks used by more than one feature
  (locale/theme providers, `useTranslate`): `apps/web/src/components/` and
  `apps/web/src/hooks/`
- Japanese and English shared copy: `apps/web/src/i18n/dictionaries.ts`
- Canonical URLs, `hreflang`, Open Graph, JSON-LD, sitemap and prerendered bodies:
  `apps/web/src/features/seo/`
- Server endpoints: `apps/api/src/`; keep the `/api` prefix because CloudFront routes it
- AWS resources and routing: `scripts/infra/lib/devtoys-stack.ts`
- GitHub Actions OIDC and deployment roles are managed centrally in
  `s-yoshiki/aws-terraform`; this repository only consumes their ARNs through
  GitHub Environment Variables.

When adding a tool, add its catalog entry, both locales and its usage guide together. Reuse an
existing workspace when possible; otherwise extend the `workspace` union, add
`features/<tool>/`, and register the component in `workspaces/registry.ts`. Keep state and
derivation in the workspace's hook so its component stays declarative, and push framework-free
logic down into `functions/`.
Use `useShareableSetting` for settings a link may restore and `useHandoffInput` for input another
tool can send. Input, keys and secrets must never reach a URL.
Keep browser-only transformations in the web app. Put operations requiring network access,
secret material, or server-side trust boundaries in the API.

## Project constraints

- The web application is a client-rendered SPA (Vite, `@tanstack/react-router`); there is no
  server runtime. `pnpm build` runs `vite build` and then `scripts/prerender.mts`, which writes
  one `index.html` per route with page-specific `<head>` tags, plus `sitemap.xml`, `robots.txt`
  and `404.html`. New routes must also be listed in `features/seo/domain/pages.ts`.
- Routes use `trailingSlash: 'always'`; CloudFront redirects `/` to `/ja/`.
- Imports within `apps/web` may use the `@/` alias.
- Follow the existing Oxlint / Oxfmt style: two spaces, single quotes, semicolons, 100 columns.
- Style with CSS Modules (`*.module.css` next to the component) and the CSS variables in
  `apps/web/src/app/globals.css`; use the Base UI wrappers in `components/ui/` before adding
  dependencies or custom primitives. Tailwind is not used (ADR 0006).
- User-facing shared text must be supplied in both Japanese and English.
- Network diagnostics must retain SSRF protections in `apps/api/src/network.ts`.
- Never deploy, bootstrap CDK, change cloud resources, or add secrets unless explicitly asked.

## Validation

Run the smallest relevant check during iteration, then the repository-level checks before
hand-off when the scope warrants it.

```sh
pnpm verify             # check and test in CI order
pnpm typecheck          # all TypeScript packages
pnpm lint               # Oxlint
pnpm format:check       # formatting without modifying files
pnpm test               # repository tests
pnpm build              # production build and prerender
```

Package-scoped equivalents are faster for focused work:

```sh
pnpm --filter @repo/web typecheck
pnpm --filter @repo/web build
pnpm --filter @repo/api test
pnpm --filter @repo/infra typecheck
pnpm --filter @repo/infra synth:dev
```

For UI changes, follow the `devtoys-interface-design` skill
(`.agents/skills/devtoys-interface-design/`, intent in `.interface-design/system.md`, ADR 0009) and inspect both `/ja/` and `/en/`, plus a representative tool route at mobile
and desktop widths. A successful typecheck alone does not validate the prerendered output.

## Mocking the API

The server-backed tools (site diagnostics, WHOIS, OGP, SEO, JWT) call `apps/api`. MSW
answers those calls from fixtures so they can be exercised without a Lambda:

```sh
pnpm --filter @repo/web dev:mock   # vite dev server with the service worker enabled
```

- `src/mocks/handlers.ts` mirrors the routes in `apps/api/src/index.ts`, and
  `src/mocks/fixtures.ts` replays the same validation errors — including the SSRF
  guards — so error states are reachable offline.
- Scenario hostnames drive the interesting branches: `sloppy.example.com` (failing SEO
  and OGP checks), `unreachable.example.com` (error banner),
  `redirected.example.com` (redirect chain and 404). Anything else returns a healthy
  page report.
- Node tests call `installMockApi()` from `src/mocks/node.ts`; unhandled requests fail
  the test instead of reaching the network.
- Mocks only load when `VITE_API_MOCKS=enabled` **and** the Vite dev server runs, so a production build contains no MSW code. The worker script is
  generated into `apps/web/public/` by `dev:mock` and is git-ignored; do not deploy it.
- When an `apps/api` route or payload changes, update the matching handler and fixture
  in the same change.

## Tests and change hygiene

- Add or update focused tests for pure logic and API security boundaries.
- Place API tests beside the source as `*.test.ts`; the package's `tsx` runner executes them.
- Avoid broad formatting churn. Run `pnpm exec oxfmt <changed-files>` for
  targeted fixes when useful.
- Do not commit generated build output or local environment files.
- Summarize changed behavior and list the validation commands actually run.

## Architecture decisions

Record new technical decisions in `docs/adr/` before implementation. Keep the ADR concise and link related historical material when it exists.
