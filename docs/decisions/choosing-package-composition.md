---
title: Choosing package composition
audience: decision
---

# Choosing package composition

Should the project install the architecture plugin only, or the quality rules too?

## Criteria

- The architecture plugin enforces ownership, layer direction, naming and the effect boundary. Without it the rules that keep slices independent do not run.
- The quality plugin enforces component and state hygiene: accessibility of dialogs, async component boundaries, flag-prop combinations, heavy render work and unexplained disables.
- The initializer can install the compatibility bundle, which carries both, or neither when the product adopts JST incrementally.

## Recommendation

Install the compatibility bundle. It pins the architecture and quality plugins at versions the compatibility manifest names, so a project never runs a combination that was not release-tested.

## Cost

The quality rules reject patterns that were previously legal, such as a component with several boolean flags. Adopting them later means a cleanup pass over existing components. Adopting neither means the architecture rules are advisory and the editor reports nothing.

## Consequence of choosing otherwise

Without the architecture plugin a cross-slice import compiles and only review catches it. Without the quality rules an unexplained inline disable passes the gate and the rule it disabled stops protecting the file. Installing the plugins separately rather than as the bundle can produce a combination the compatibility manifest does not name.

## Reversal

Add the bundle to an existing project by installing it and running the fast gate; repair the reported findings rather than adding disables. Remove a plugin only through a decision record, because the policy file and the CI configuration both reference it.

## Related

- [Ecosystem](../concepts/ecosystem.md) for which repository publishes which package.
- [Compatibility](../reference/compatibility.md) for the pinned ranges.
- [Quality rule catalog](../reference/quality-rules.md) for the rules the quality plugin reports.
