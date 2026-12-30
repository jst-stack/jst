---
title: Projections
audience: decision
---

# Projections

## Context

A reader who looks for a rule in the package repository that ships it should not have to know that the template repository owns the documentation. Leaving the old package pages in place recreates the drift the catalog was introduced to remove.

## Decision

Each canonical package repository commits one generated pointer page per rule it ships. The page names the identifier, the prohibition, the repair command and the canonical entry, and it says that the catalog is the place to edit. The template side verifies the pointers.

## Consequences

The package documentation tree stays useful without becoming a second source. A checkout that is dirty or on another branch is skipped with a finding rather than partially rewritten, so a failed run never leaves a repository half-generated.

## Alternatives considered

Publishing package documentation from a separate build pipeline would keep repositories smaller but would make the pointer impossible to read offline. Removing the package pages entirely would leave a reader with nothing to find.
