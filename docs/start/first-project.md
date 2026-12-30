---
title: First project
audience: start
---

# First project

This page is the shortest path from an empty directory to a passing fast gate.

## Create the project

```bash
npm create jst@latest my-app
cd my-app
npm install
npm run check
```

The initializer asks for the package manager, the styling approach and whether the architecture plugin and the quality rules should be installed. Accepting the defaults installs the architecture plugin, the quality rules and the agent integration server.

## Confirm the gate

```bash
npm run check
```

The fast gate runs type generation, lint, the architecture doctor, the unit suite, the dead-code check, the policy consistency check, the workspace check and the documentation check. A clean run prints one JSON report with one entry per step.

## Remove the demo

The generated project ships a reference domain. Removing it means deleting the demo slices, not the kernel: `src/app/container`, provider discovery, the architecture checks and this documentation stay. Follow [the walkthrough](first-feature.md) to build the first real slice.

## Where to go next

- [Installation and run](installation.md) explains every initializer option.
- [Project health](project-health.md) lists the evidence a healthy project carries.
- [Supported versions](../reference/compatibility.md) lists the pinned toolchain.
