---
title: Enforcement model
audience: concept
---

# Enforcement model

A convention that only a reviewer enforces erodes. JST turns each structural decision into a check that runs in the editor, in the commit hook and in the gate, and proves the check still works.

## From rule to check

1. The decision is written as a policy field or an exception record, not as prose.
2. A rule reads the policy and reports a stable diagnostic code.
3. The gate runs the rule through lint and the architecture doctor.
4. A proof run asserts that a fixture violating the rule still fails, and that a repaired fixture passes.

## The three execution points

| Point | What runs | Feedback |
| --- | --- | --- |
| Editor | the architecture and quality plugins | the diagnostic while typing |
| Commit hook | lint on staged files | the same diagnostic before commit |
| Gate | `npm run check` | the aggregate report and the exit code |

## Why the gate has no warning mode

A documentation or architecture finding either fails the gate or does not exist. A baseline would let a divergence survive a release while the report looks clean, so the documentation check reports every divergence as a failure with a repair. See [the fast gate decision](../decisions/fast-gate.md).

## Proofs

The proof command runs the rule set against fixtures that must fail and fixtures that must pass. [Proofs](proofs.md) describes what a proof asserts; [project health](../start/project-health.md) lists the evidence a repository carries.
