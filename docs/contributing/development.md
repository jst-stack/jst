---
title: Development
audience: contributing
---

# Development

## Repository layout

| Path | What lives there |
| --- | --- |
| `src/` | the product code: `app`, `pages`, `modules`, `features`, `entities`, `widgets`, `shared` |
| `scripts/` | the gate, the slice generator and the documentation toolchain |
| `docs/` | the canonical documentation home |
| `skills/` | the architecture skill the agent server reads by heading |
| `e2e/` | the end-to-end suite and its report gate |
| `packages/` | extracted workspace packages, each with one public export |

## Local setup

```bash
npm ci
npx playwright install chromium
npm run check
```

`npm ci` requires the npm major named in `jst.compatibility.json`. Never hand-edit dependency entries in the lockfile.

## The gate ladder

1. `npm run lint:fix` for mechanical import, formatting and stylesheet repairs.
2. `npm run test:unit` for the unit and component suite.
3. `npm run check` for the fast gate.
4. `npm run check:release` for the release gate and the production audit.

A gate step never runs out of order on purpose: when a later step fails, the report names the step that failed, and only that step needs re-running.

## Fixtures before rules

A rule is written after the fixture that violates it and the fixture that satisfies it. Without the violating fixture the rule has no defined edge; without the satisfying fixture the legal half is forgotten. [Adding a fixture](adding-a-fixture.md) describes where a fixture lives.
