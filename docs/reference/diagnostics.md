---
title: Diagnostics
audience: reference
---

# Diagnostics

Every check emits codes from a stable namespace, and every code is listed here with its family and the command that reproduces it. The list is generated from the published diagnostics export of the installed plugin, so a code that exists in the plugin but not on this page fails the documentation check.

## The codes

<!-- docs:generated:diagnostics-index -->

| Code | Family | Repair command | Anchor |
| --- | --- | --- | --- |
| `architecture.kernel-dependency` | architecture | `npm run lint:architecture` | architecture.kernel-dependency |
| `architecture.layer-directory` | architecture | `npm run lint:architecture` | architecture.layer-directory |
| `architecture.module-public-api` | architecture | `npm run lint:architecture` | architecture.module-public-api |
| `architecture.module-public-api-budget` | architecture | `npm run lint:architecture` | architecture.module-public-api-budget |
| `architecture.provider-discovery` | architecture | `npm run lint:architecture` | architecture.provider-discovery |
| `architecture.provider-scope` | architecture | `npm run lint:architecture` | architecture.provider-scope |
| `artifact.source-map` | artifact | `npm run lint:artifact` | artifact.source-map |
| `budgets.baseline-overage` | budgets | `npm run lint:budgets` | budgets.baseline-overage |
| `budgets.css-gzip` | budgets | `npm run lint:budgets` | budgets.css-gzip |
| `budgets.decision-missing` | budgets | `npm run lint:budgets` | budgets.decision-missing |
| `budgets.duplicate-dependency` | budgets | `npm run lint:budgets` | budgets.duplicate-dependency |
| `budgets.javascript-gzip` | budgets | `npm run lint:budgets` | budgets.javascript-gzip |
| `budgets.unexpected-chunk` | budgets | `npm run lint:budgets` | budgets.unexpected-chunk |
| `consistency.hardcoded-default` | consistency | `npm run check:policy` | consistency.hardcoded-default |
| `dead-code.unused-export` | dead-code | `npm run knip` | dead-code.unused-export |
| `dead-code.unused-file` | dead-code | `npm run knip` | dead-code.unused-file |
| `dead-code.unused-type` | dead-code | `npm run knip` | dead-code.unused-type |
| `dead-code.unwired-slice` | dead-code | `npm run knip` | dead-code.unwired-slice |
| `e2e.executed-minimum` | e2e | `npm run test:e2e` | e2e.executed-minimum |
| `e2e.missing-reason` | e2e | `npm run test:e2e` | e2e.missing-reason |
| `e2e.skip-ratio` | e2e | `npm run test:e2e` | e2e.skip-ratio |
| `e2e.skipped-smoke` | e2e | `npm run test:e2e` | e2e.skipped-smoke |
| `e2e.threshold-relaxed` | e2e | `npm run test:e2e` | e2e.threshold-relaxed |
| `e2e.zero-discovered` | e2e | `npm run test:e2e` | e2e.zero-discovered |
| `policy.consistency` | policy | `npm run check:policy` | policy.consistency |
| `policy.effect-duplicate` | policy | `npm run check:policy` | policy.effect-duplicate |
| `policy.effect-pair` | policy | `npm run check:policy` | policy.effect-pair |
| `policy.unknown-key` | policy | `npm run check:policy` | policy.unknown-key |
| `ssr.browser-global` | ssr | `npm run lint:architecture` | ssr.browser-global |
| `ssr.cache-leak` | ssr | `npm run lint:architecture` | ssr.cache-leak |
| `ssr.mutable-shared-state` | ssr | `npm run lint:architecture` | ssr.mutable-shared-state |
| `styles.module-name` | styles | `npm run lint:styles` | styles.module-name |
| `styles.owner-missing` | styles | `npm run lint:styles` | styles.owner-missing |
| `workspace.decision-headings` | workspace | `npm run check:workspaces` | workspace.decision-headings |
| `workspace.decision-link` | workspace | `npm run check:workspaces` | workspace.decision-link |
| `workspace.decision-location` | workspace | `npm run check:workspaces` | workspace.decision-location |
| `workspace.deep-import` | workspace | `npm run check:workspaces` | workspace.deep-import |
| `workspace.dependency-cycle` | workspace | `npm run check:workspaces` | workspace.dependency-cycle |
| `workspace.manifest-missing` | workspace | `npm run check:workspaces` | workspace.manifest-missing |
| `workspace.microfrontend-contract` | workspace | `npm run check:workspaces` | workspace.microfrontend-contract |
| `workspace.microfrontend-script` | workspace | `npm run check:workspaces` | workspace.microfrontend-script |
| `workspace.name-missing` | workspace | `npm run check:workspaces` | workspace.name-missing |
| `workspace.public-entry` | workspace | `npm run check:workspaces` | workspace.public-entry |
| `workspace.root-registration` | workspace | `npm run check:workspaces` | workspace.root-registration |
| `workspace.undeclared-dependency` | workspace | `npm run check:workspaces` | workspace.undeclared-dependency |
| `workspace.wildcard-export` | workspace | `npm run check:workspaces` | workspace.wildcard-export |

<!-- /docs:generated:diagnostics-index -->

## Families

The family is the prefix before the first dot. Architecture and quality codes come from the rule packages; the policy and consistency families come from the policy check; budgets and artifact come from the full gate; the dead-code family comes from the unused-code check; the end-to-end family comes from the release gate; the server rendering, styles and workspace families come from their own checks.

## Third-party families

Two documented families are produced by tools JST does not own: the doctor reports React guidelines at a pinned version, and the stylesheet check reports Stylelint findings at a pinned version. Both are catalogued as third-party entries so their repair text lives beside the other entries rather than in prose that drifts.

## Reading a code

A code names the condition, not the file. The file comes from the failure output; the code tells you what to do about it. If a code is missing from this page, the documentation check has already failed.
