---
title: Project health
audience: start
---

# Project health

A healthy JST project produces evidence, not assurances. This page lists the evidence the template already produces and where to look.

## Evidence in the repository

| Evidence | Produced by | Where to look |
| --- | --- | --- |
| Fast gate report | `npm run check` | one JSON report on standard output |
| Architecture proof | `npm run proof:architecture` | a passing proof run over the enforced rules |
| Compatibility manifest | `jst.compatibility.json` | the pinned versions of the ecosystem |
| Documentation check | `npm run check:docs` | one report with counts and findings |
| Exception records | the exception file named by the policy | reviewed, expiring deviations |

## The checks that must stay green

- `npm run check` runs the fast gate and fails on the first diverging step.
- `npm run check:docs` fails when documentation drifts from its sources.
- `npm run lint:artifact` fails when the production artifact exceeds a budget.

## When health degrades

A failing gate is a report, not an interruption. Read the reported step, run the named repair command, and re-run only the step that failed. [Troubleshooting](../operations/troubleshooting.md) lists the failure classes and their first diagnostic command.
