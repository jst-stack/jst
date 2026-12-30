---
title: Choosing a construct
audience: decision
---

# Choosing a construct

Which construct do I create: a component, a feature, an entity, a module, a package or a microfrontend?

## Criteria

- A single piece of markup with no state of its own is a **component**.
- One user workflow with interaction state is a **feature**.
- A domain concept that more than one workflow needs is an **entity**.
- A capability that spans several routes and stops being cohesive in the global layer tree is a **module**.
- Code that must be reused, owned, built or released independently is a **package**.
- Independent deployment with an operational host contract is a **microfrontend**.

## Recommendation

Start with the smallest construct that owns the decision. A route-local need starts page-local; promote it to a feature when it gains an independent workflow, to an entity when a second workflow needs the same domain concept, and to a module when one capability spans routes. Promote a proven module to `packages/*` only for real reuse, ownership, build or release pressure.

## Cost

Each promotion adds files, a public API and a test boundary. A module hides its internals behind one public API file, which is cheaper than a package but still a boundary a reviewer must understand. A package adds a build and release contract to the product.

## Consequence of choosing otherwise

Choosing too small a construct collapses responsibilities into one slice and the layer rules start reporting; choosing too large a construct creates a boundary nobody needed and the public API becomes a pass-through. Microfrontends chosen for repository size rather than deployment independence are the most expensive mistake in this list, because they add a runtime contract to every release.

## Reversal

Move code up or down the ladder in the same pull request as the boundary change: extract a feature out of a page, split a module back into features, or fold a package back into the product. The generated slice and package commands write the boundary files so the move is mechanical.

## Related

- [Ownership](../concepts/ownership.md) for what each slice owns.
- [Architecture evolution](../concepts/architecture-evolution.md) for the promotion ladder.
- [Architecture rules](../reference/architecture-rules.md) for the rules that report a boundary violation.
