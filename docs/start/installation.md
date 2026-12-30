---
title: Install and run
audience: start
---

# Install and run

This page gets a working checkout and a green gate. Do not start a feature until the gate is green on the untouched template, because a pre-existing failure makes every later failure ambiguous.

## Requirements

Node `>=24.15.0 <25`, npm `>=11 <12`, and a Chromium build for the end-to-end suite. The pinned ranges are recorded in the [compatibility table](../reference/compatibility.md).

## Steps

1. Create the project from the initializer or clone the template.
2. Run `npm run setup` to install dependencies and the Playwright browser.
3. Run `npm run check` to execute the fast gate.

```bash
npm run setup
npm run check
```

`npm run check` runs the fast steps in order: type generation, lint, the doctor, the unit suite, the dead-code check, the policy consistency check, the workspace check and the documentation check. A failure names the step, the diagnostic code and the repair.

## When the gate fails on a fresh checkout

- `artifact.*` codes only appear in the full gate. You are running the wrong subset if you see them here.
- `policy.*` codes mean the effective policy differs from the declared policy. Read [Configuration](../reference/configuration.md).
- `workspace.*` codes mean a package manifest disagrees with the workspace decisions. Read [Project health](project-health.md).

## Next

Now build one slice: [Walk the first slice](walking-skeleton.md).
