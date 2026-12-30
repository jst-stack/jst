---
title: CI matrix
audience: guide
---

# CI matrix

Continuous integration runs the same checks a developer runs, on the environments a release claims to support. Each job runs one mode and one gate, so a failure names the job that broke.

## The jobs

| Job | Gate | Runs |
| --- | --- | --- |
| validate | fast | `npm run check`, on the pinned Node version |
| browser matrix | full | the smoke suite on Chromium, Firefox and WebKit |
| build | full | `npm run build` and the production artifact budget |
| security | release | the dependency audit, the dependency review and the supply-chain scan |
| docs | fast | `npm run check:docs` and `npm run docs:generate -- --check` |
| release canary | release | the generated project on npm and pnpm, on Linux, macOS and Windows |

The [command modes](../reference/cli-modes.md) page defines what each mode reads and writes.

## Required pull-request checks

A pull request cannot merge until `validate`, `docs` and `build` pass. The browser matrix and the security job run on every pull request as well, but they are allowed to finish after review starts; a failure in either still blocks the merge.

## What a job must not do

A job must not retry a failing test until it passes, must not skip a browser to keep the matrix green, and must not run a local-mode task. The [flake policy](e2e.md) applies to CI exactly as it applies locally.

## Related

- [Command modes](../reference/cli-modes.md): what each mode reads and writes.
- [End-to-end tests](e2e.md): the suite the browser matrix runs.
- [Project health](../start/project-health.md): the evidence each job publishes.

