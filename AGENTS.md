# AGENTS.md

Guidance for coding agents working in this repo. Humans: see README.md.

Work is tracked in Linear: [Terminal Site (codedeep.ly)](https://linear.app/sierra-thacker-studios/project/terminal-site-codedeeply-ff37f12f09d5).
One card = one branch; use the card's git branch name (`feature/sle-<n>-...`).

## Commands

| Command          | What it does                                                                      |
| ---------------- | --------------------------------------------------------------------------------- |
| `yarn dev`       | Next dev server                                                                   |
| `yarn build`     | Static export to `out/`                                                           |
| `yarn start`     | Serve `out/` on port 3000                                                         |
| `yarn lint`      | ESLint + Prettier (husky pre-commit runs this)                                    |
| `yarn typecheck` | `tsc --noEmit`                                                                    |
| `yarn test`      | Vitest unit tests (`src/**/*.test.ts`)                                            |
| `yarn ci`        | lint:ci → typecheck → test → build. Run before pushing.                           |
| `yarn test:e2e`  | Builds the Docker image, runs it, then `scripts/smoke.sh` and Playwright (`e2e/`) |

Run `yarn install --frozen-lockfile` first if eslint is missing. `yarn test:e2e`
needs Docker and a Playwright Chromium on the host; install it once with
`yarn playwright install --with-deps chromium`. Env knobs: `E2E_IMAGE`, `E2E_SKIP_BUILD=1`, `E2E_PORT`. Extra
args go to `playwright test`.

## CI gate

`.github/workflows/ci.yml` runs two jobs on every PR. Both are required on
`master`:

1. **Validate**: `yarn ci`.
2. **Docker smoke + e2e**: `yarn test:e2e`. The Playwright report is uploaded on failure.

The `master` ruleset also requires signed commits, a PR, and every review thread
resolved (CodeRabbit reviews each PR). Resolve or fix threads before merging.

## How it's built

- Next 15 pages router, `output: 'export'`. No server runtime; everything is static.
- Source: `src/{api,components,interfaces,pages,styles,utils}`.
- The production image (`Dockerfile`) builds the export and serves it from
  `nginx-unprivileged` on port 3000 (`nginx/`).

### How terminal commands are wired

1. Each command is an exported async function in `src/utils/bin/*.ts`:
   `(args: string[]) => Promise<string>`, returning text or HTML.
2. `src/utils/bin/index.ts` re-exports them. **Every export becomes a command.**
   Helpers that must not be commands go in `commandBlacklist` in
   `src/utils/bin/utils.ts`.
3. `src/utils/shellProvider.tsx` `execute()` dispatches `bin[cmd](args)`.
   `clear` is special-cased; `theme` is disabled.
4. `setHistory(output, commandText)` appends with a functional update so slow
   async commands don't drop entries. Keep it that way; `e2e/terminal.spec.ts`
   tests the ordering.

`about` fetches the bio from `config.json` `bioUrl` and `weather` calls an
external API; E2E tests stub or block those third-party requests. `quote` picks
from the bundled `technologyQuotes` in `src/api/quotes.ts`, with no network.

## Deploy

Every push to `master` deploys automatically. Hosting is managed outside this
repo. The container needs `ORIGIN_AUTH_TOKEN` at runtime (32–128 characters,
`A-Za-z0-9_-` only; `openssl rand -hex 32` works) and refuses to start
otherwise; requests without a matching `X-Origin-Auth` header get 403,
except `/healthz`.

Never commit hosting details: origin hostnames, tokens, account or app IDs.
Those live in `AGENTS.local.md`, which is untracked (`.git/info/exclude`).

## Conventions

- Conventional commits (`fix(shell): ...`, `chore(deps): ...`), with `Refs SLE-<n>`.
- `gh` defaults to the upstream fork; pass `--repo codedeeply/terminal-site`.
- Dependencies: Dependabot runs weekly, grouped. Pins in `package.json`
  `resolutions` carry a reason in their PR; `**/flat-cache/rimraf` goes away
  with ESLint 9.
