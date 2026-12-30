---
title: Quality rules
audience: reference
---

# Quality rules

The quality plugin reports component and state hygiene. These rules are independent of the layer rules: a slice can satisfy every import boundary and still fail a quality rule.

## The rules

<!-- docs:generated:quality-rules-index -->

| Identifier | Prohibition | Repair command | Anchor |
| --- | --- | --- | --- |
| `quality/modal-dialog` | Require verifiable primitives for every custom dialog surface. | `npm run lint` | quality/modal-dialog |
| `quality/no-async-component` | Keep asynchronous orchestration out of React components. | `npm run lint` | quality/no-async-component |
| `quality/no-async-effect-race` | Require cancellation or an active guard for asynchronous effect work. | `npm run lint` | quality/no-async-effect-race |
| `quality/no-complex-workflow` | Keep orchestration workflows small and single-purpose. | `npm run lint` | quality/no-complex-workflow |
| `quality/no-dangerous-html` | Reject raw HTML injection and unparsed dynamic markup. | `npm run lint` | quality/no-dangerous-html |
| `quality/no-direct-runtime-effect` | Keep direct browser runtime access out of components and models. | `npm run lint` | quality/no-direct-runtime-effect |
| `quality/no-flag-prop-combinations` | Prefer one explicit variant or composition over combinations of boolean variant props. | `npm run lint` | quality/no-flag-prop-combinations |
| `quality/no-heavy-render-work` | Keep aggregation and in-place sorting out of React render functions. | `npm run lint` | quality/no-heavy-render-work |
| `quality/no-module-side-effect` | Keep module scope free of implicit side effects. | `npm run lint` | quality/no-module-side-effect |
| `quality/no-shared-state-mutation` | Reject direct mutation of shared store state. | `npm run lint` | quality/no-shared-state-mutation |
| `quality/no-unexplained-disable` | Require a concrete reason for every ESLint suppression and reject file-wide disables. | `npm run lint` | quality/no-unexplained-disable |

<!-- /docs:generated:quality-rules-index -->

## Exceptions

The same exception file covers both plugins. A record names the rule identifier, the files and an expiry, and the disable-directive rule rejects an inline disable regardless of which plugin the rule belongs to.

## Related

- [Architecture rules](architecture-rules.md) for the structural rules.
- [Diagnostics](diagnostics.md) for the codes the quality checks emit.
- [Guides: accessibility](../guides/accessibility.md) for the rules that exist because of verifiability.
