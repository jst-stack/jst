---
title: Architecture rules
audience: reference
---

# Architecture rules

The architecture plugin reports the rules below. Each rule forbids one structure, allows the form that replaces it, and names the command that proves a repair. The identifiers and descriptions are generated from the installed plugin and the committed catalog.

## The rules

<!-- docs:generated:architecture-rules-index -->

| Identifier | Prohibition | Repair command | Anchor |
| --- | --- | --- | --- |
| `architecture/disable-directive` | Require reviewed policy exceptions instead of inline JST rule disables. | `npm run lint:architecture` | architecture/disable-directive |
| `architecture/dto-contract` | Require a schema for every transport shape and a mapper in the slice model layer. | `npm run lint:architecture` | architecture/dto-contract |
| `architecture/effect-lifecycle` | Require every acquired browser resource to be released on every exit path. | `npm run lint:architecture` | architecture/effect-lifecycle |
| `architecture/effects-at-boundary` | Keep browser and network effects behind adapters. | `npm run lint:architecture` | architecture/effects-at-boundary |
| `architecture/file-contract` | Enforce JST file roles and slice structure. | `npm run lint:architecture` | architecture/file-contract |
| `architecture/import-contract` | Enforce exact layer direction and slice isolation. | `npm run lint:architecture` | architecture/import-contract |
| `architecture/transport-boundary` | Keep transport shapes at the repository boundary and return the mapper result. | `npm run lint:architecture` | architecture/transport-boundary |
| `architecture/ui-contract` | Keep view modules independent from orchestration dependencies. | `npm run lint:architecture` | architecture/ui-contract |

<!-- /docs:generated:architecture-rules-index -->

## Exceptions

A reviewed deviation is a scoped record in the exception file named by the policy, with an owner, a reason and an expiry. An inline disable is itself a violation, reported by the disable-directive rule, because it passes the gate without leaving a record.

## Related

- [Diagnostics](diagnostics.md) lists the codes the architecture checks emit.
- [Configuration](configuration.md) documents the policy fields these rules read.
- [Decisions](../decisions/index.md) records why the rule set is what it is.
