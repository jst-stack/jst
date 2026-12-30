---
title: Decision records
audience: contributing
---

# Decision records

## When a record is required

A decision record is required when a change alters a boundary another person may already depend on: a rule, a policy field, a documentation URL, a package range or the shape of a slice. A typo fix, a new page inside an existing section and a new fixture do not need one.

## What it contains

Every record answers four questions as ordered `##` headings, because the documentation check enforces the order:

- `Context`: what situation forces a choice.
- `Decision`: what was chosen, in the present tense.
- `Consequences`: what becomes easier, what becomes harder and what must be migrated.
- `Alternatives considered`: what was rejected and why.

## Where it lives

An ecosystem-wide record lives in `docs/decisions/`. A record that belongs to the documentation system itself lives in `docs/contributing/adr/`. A product-specific exception lives in the exception file the policy names, with an owner, a reason and an expiry.

## A worked example

[The fast gate decision](../decisions/fast-gate.md) is a complete record: the context is a check that could warn instead of fail, the decision is a hard failure with no baseline, the consequence is that a divergence blocks a merge, and the alternative considered was a warning mode with a baseline file.
