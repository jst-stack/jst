---
title: Ecosystem
audience: concept
---

# Ecosystem

JST is several repositories that release together. This page is the one place that records which repository owns which package, which checkout is canonical, and what each package is responsible for.

## Reading the table

The checkout column is the directory name next to the template repository. The pinned version column comes from the template compatibility manifest, so the table and the release cannot disagree. A repository marked stale receives no generated page; a repository marked out of scope is listed for orientation only.

## Why the table is generated

A hand-written list of repositories goes stale the first time a package is renamed. The table is rendered from the ecosystem catalog joined with the compatibility manifest, and the ecosystem check fails when a manifest package has no catalog record, when two checkouts claim the same package, or when a row names a repository the catalog does not declare.

## How to add a package

Add the record to the catalog with its responsibility and its version source, add the package to the compatibility manifest, then run the generator. The check reports any missing half.

<!-- docs:generated:ecosystem-table -->

| Repository | Checkout | Package | Pinned version | Status | Responsibility |
| --- | --- | --- | --- | --- | --- |
| jst-stack/create-jst | `create-jst` | `create-jst` | >=0.4.0 <0.5.0 | canonical | Project initializer and migration command for generated JST projects. |
| jst-stack/eslint-plugin | `eslint-plugin` | none | not versioned | stale | Earlier compatibility checkout superseded by the canonical bundle checkout. |
| jst-stack/eslint-plugin | `eslint-plugin-jst` | `@jst-stack/eslint-plugin` | >=1.1.0 <1.2.0 | canonical | Compatibility bundle re-exporting the architecture and quality rule sets. |
| jst-stack/eslint-plugin-architecture | `eslint-plugin-architecture` | `@jst-stack/eslint-plugin-architecture` | not versioned | canonical | Architecture lint rules, the policy schema and the check diagnostics. |
| jst-stack/eslint-plugin-quality | `eslint-plugin-quality` | `@jst-stack/eslint-plugin-quality` | not versioned | canonical | Source-quality lint rules for React and TypeScript code. |
| jst-stack/jst | `js-template` | none | not versioned | canonical | Template repository that owns the documentation home, the architecture policy and the quality gates. |
| jst-stack/jst-mcp | `jst-mcp` | `@jst-stack/mcp` | not versioned | canonical | Agent integration server exposing task, scaffold, recipe, section and gate tools. |
| jst-stack/jst-showcase | `jst-showcase` | none | not versioned | out-of-scope | Example application built from the template, outside the documentation contract. |

<!-- /docs:generated:ecosystem-table -->

## Related

- [Decisions](../decisions/index.md) records why the canonical checkouts are what they are.
- [Reference: compatibility](../reference/compatibility.md) lists the pinned ranges.
- [Contributing](../contributing/index.md) describes the release flow across the repositories.
