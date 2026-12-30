---
title: Architecture
audience: concept
---

# Architecture

JST divides a product into vertical slices. A slice owns everything one workflow needs, and the layer order inside the slice is enforced by the architecture plugin.

## The layers

The policy declares one directory per role. A role directory belongs to exactly one [layer](../glossary.md#layer), and the layer map in the testing guide assigns a test type to each layer. The ordered responsibilities run from the domain outward:

1. Model and mapper: pure domain vocabulary, invariants and conversions.
2. Parser and schema: validation of payloads that arrive from outside.
3. Repository adapter and gateway: the effect boundary.
4. Service: orchestration that survives another UI.
5. View model: derived view state and actions.
6. Component and route: rendering and composition.

## The slice kinds

- `entities` own a domain concept and its reusable state.
- `features` own one user workflow.
- `modules` own a capability that spans several routes behind one public API file.
- `widgets` own a composite presentational unit.
- `pages` compose slices for a route and stay thin.

## Dependency direction

Imports flow inward and downward. A slice imports a lower layer directly when the dependency is stable and pure, and receives an effectful dependency through its port. Sibling production slices do not import each other; they compose in a higher layer. The rule identifiers that report a violation are listed in the [architecture rule catalog](../reference/architecture-rules.md).

## Where the layout is declared

The policy file is the source of the layout: role directories, slice directories, entry suffixes and test suffixes. [Configuration](../reference/configuration.md) documents every field, and [example policy](../reference/example-policy.md) shows a complete file.
