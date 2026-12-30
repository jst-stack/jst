---
title: Canonical catalog
audience: decision
---

# Canonical catalog

## Context

Both rule packages documented their rules in their own pages, and the bundle repository repeated the same pages. Three copies of one prohibition drifted apart within a release, and no check could say which copy was right.

## Decision

Rule documentation lives in one committed catalog inside the template repository. Each entry carries the identifier, the owner package, the prohibition, the allowed form, the repair, the command that proves the repair, the exception and the lifecycle status.

## Consequences

Every page that lists rules is generated from the catalog, and the coverage check fails when an installed plugin exports a rule the catalog does not describe. A renamed identifier keeps a record with a superseded reference until the retention window closes.

## Alternatives considered

Generating documentation inside each package keeps the package self-contained, but it duplicates the fix instructions that readers actually need. A database or a hosted service adds a deployment dependency to a documentation tree that must work offline in a checkout.
