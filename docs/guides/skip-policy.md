---
title: Skip policy
audience: guide
---

# Skip policy

A skipped test is a claim that a behaviour does not need proving yet. The gate accepts that claim only when the test states why and the suite still executes enough tests to be meaningful.

## A skip requires a reason

A skipped test carries a reason that names the blocked condition and what unblocks it. A skip without a reason fails the run. The reason is a sentence, not a ticket number and not `temporary`.

## The thresholds

| Field | Default | What it bounds |
| --- | --- | --- |
| `e2e.minExecutedSmoke` | `5` | the smallest number of smoke tests that must actually execute |
| `e2e.maxSkipRatio` | `0.1` | the highest share of end-to-end tests that may be skipped |

Both defaults are restated from [Configuration](../reference/configuration.md). A project that changes either threshold records the reason in the policy field `e2e.decision`, which stays `null` while the committed thresholds stand.

## What fails the run

- a skipped test with no reason;
- fewer executed smoke tests than `e2e.minExecutedSmoke`;
- a skipped share above `e2e.maxSkipRatio`;
- a relaxed threshold with `e2e.decision` still `null`.

## Related

- [End-to-end tests](e2e.md): the flavours and the flake policy.
- [Configuration](../reference/configuration.md): the full definition of each field.
- [CI matrix](ci-matrix.md): which job enforces the thresholds.

