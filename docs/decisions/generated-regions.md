---
title: Generated regions
audience: decision
---

# Generated regions

## Context

Tables that restate policy, commands or rules are wrong the moment the source changes. Generating them only when someone remembers leaves the published page stating last release behaviour.

## Decision

Generated content lives between a pair of HTML comment markers inside an ordinary page. The generator rewrites only the marked block, and the fast gate runs the generator in check mode and fails when a committed region differs from the generated content.

## Consequences

Readers see the content without running anything, and reviewers see the generated diff in the pull request. Editing inside a region is overwritten on the next run, which is why the page says so next to the region and why the check reports the region name on drift.

## Alternatives considered

Generating the page from scratch would delete the surrounding prose that explains the table. A runtime include would make the published documentation depend on a build step and would hide drift from review.
