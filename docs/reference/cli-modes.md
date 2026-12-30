---
title: Command modes
audience: reference
---

# Command modes

Every task in the repository runs in one of four modes. The mode says what the task reads, what it may write, and whether the fast gate runs it. [Commands](commands.md) lists every task with its mode and whether it mutates the tree.

## The four modes

| Mode | What it reads | What it writes | Run it |
| --- | --- | --- | --- |
| fast | source, tests, policy, documentation | nothing | on every save and in the fast gate |
| full | the production build, the browser and the dependency graph | `build/`, `coverage/`, `playwright-report/` | before review and in the release gate |
| local | the development server and generated slices | `src/`, `.react-router/` | while working, never in a gate |
| release | published artifacts, the compatibility manifest and the tags | nothing in the tree | in the release train |

## Which mode a task runs in

The mode is a property of the task, recorded in `docs/reference/commands.notes.json`. A task that writes into the tree is never part of the fast gate, and a task that needs the network is never part of the fast gate either.

## What the gate runs

`npm run check` runs the fast tasks in order and stops at the first failure. `npm run check:release` adds the full tasks. `npm run check:docs` runs the documentation check on its own, and the fast gate runs it as the `docs` step.

## When a mode is wrong

A task that needs the production build but claims to be fast makes the gate slow and flaky. A task that writes into the tree but claims to be fast makes the gate non-deterministic. Both are recorded as a `commands` finding by `npm run check:docs`.

## Related

- [Commands](commands.md): the task table with modes and mutation flags.
- [The fast gate decision](../decisions/fast-gate.md): why the gate fails hard.
- [CI matrix](../guides/ci-matrix.md): which job runs which mode.

