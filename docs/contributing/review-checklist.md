---
title: Review checklist
audience: contributing
---

# Review checklist

A reviewer verifies the change against the contract it touches, not against a memory of the convention.

## For a rule

- A violating fixture and a satisfying fixture exist and are asserted.
- The diagnostic code is stable and carries the five catalog statements.
- The catalog entry, the generated regions and the package projection are in the same change.
- The compatibility manifest names the new range, and the bundle re-exports the rule.

## For a documentation page move

- The new page exists under one of the eight sections with front matter and a single `#` heading.
- The old path carries a redirect stub with `audience: redirect` and a meta refresh.
- `docs/_redirects.json` has exactly one record for the old path, with a `removeAfter` release.
- Every link into the old path still resolves through the stub.

## For a release

- Every repository gate is green, including the documentation check.
- The compatibility manifest and the published package ranges agree.
- The released-artifact canary passed before the compatibility row was advertised.
- Changelogs name every breaking change and its migration path.

## Required pull-request checks

The fast gate runs on every pull request, and the release gate runs on the release branch. A pull request that changes a published package also runs its package dry run.
