---
title: Failure recovery
audience: ai
---

# Failure recovery

Read the failure class before re-running anything. Every class below names the first diagnostic command and the safe repair.

| Failure class | First diagnostic command | Safe repair |
| --- | --- | --- |
| Budget | `npm run lint:budgets` | split the file or function; never raise the budget in a feature branch |
| Architecture | `npm run lint` | move the responsibility to the reported boundary or inject a narrow port |
| Policy consistency | `npm run check:policy` | fix the policy field the check names, through a reviewed decision record |
| Workspace graph | `npm run check:workspaces` | fix the declared dependency rather than the import |
| End-to-end flake | `npm run test:e2e` | re-run the failing scenario once with the trace, then fix the wait condition |
| Documentation drift | `npm run check:docs` | run `npm run docs:generate` and commit the result |

## What the agent may not do to recover

- Add an inline `eslint-disable` comment. A reviewed deviation is an exception record with a reason and an expiry.
- Raise a budget to make a finding disappear.
- Introduce architecture the policy does not declare, such as a new role directory, without a decision record.
- Re-run a passing gate to confirm a failure that no longer reproduces.

## When the repair is a decision

If the finding is correct and the code is intentional, the repair is a decision record plus a policy change, reviewed like any other boundary change. [Adding a rule](../contributing/adding-a-rule.md) describes that path.
