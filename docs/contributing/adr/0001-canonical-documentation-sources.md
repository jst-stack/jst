---
title: 'ADR 0001: Canonical documentation sources'
audience: contributing
---

# ADR 0001: Canonical documentation sources

## Context

Documentation was split across the template repository, five package READMEs, a skill file and a migration guide. The same rule was described in several places, and the descriptions drifted. A reader could not tell which copy was authoritative, and a package page could contradict the plugin it described.

## Decision

Precedence has five levels, from strongest to weakest:

1. The executable contract: the plugin rule registry, the published diagnostics export, the policy schema, the task manifest and the initializer help output.
2. The committed catalogs that carry prose the executable contract cannot express: the rule catalog, the configuration field records, the command notes, the glossary terms and the layer map.
3. The canonical pages under `docs/`, including their generated regions.
4. The generated pointer pages in package repositories, which defer to the canonical catalog entry.
5. Package READMEs, which keep install instructions, release notes and the package API only.

A generated region is committed and verified by regeneration, never edited by hand. A package rule page is a projection: it carries the canonical identifier, the prohibition, the repair command and the canonical URL, and nothing else. A divergence is a hard failure in the fast gate, with no baseline and no warning mode.

## Consequences

Every derived fact has one source and one generator. A change to a rule, a field or a task is a change to a catalog record plus a regeneration, and the gate reports the page that drifted. Package repositories no longer own prose, so their release process does not need a documentation review. The cost is a toolchain in the template repository and a generated-region marker in every page that repeats a derived fact.

## Alternatives considered

- **Hand-written documentation with review**: rejected because a reviewer cannot compare a page against a rule registry reliably, and drift appears between reviews.
- **A documentation package published separately**: rejected because it adds a release contract and a version-compatibility axis for one internal consumer.
- **A warning mode with a baseline file**: rejected because a baseline lets a divergence survive a release while the report looks clean.
