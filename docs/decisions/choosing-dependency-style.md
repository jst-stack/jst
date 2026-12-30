---
title: Choosing a dependency style
audience: decision
---

# Choosing a dependency style

Does this dependency use injection or a direct import, and do I need a repository, an application service or a view model?

## Criteria

- A stable, pure lower layer — a type, a pure model, a mapper, a component — is imported directly.
- An effectful or replaceable boundary — HTTP, storage, a clock, analytics, a request-scoped service — is a consumer-owned port with an adapter bound at a composition root.
- A dependency that only a test needs to substitute is a port even if its production implementation is trivial.
- A plain data value is never injected.

## Recommendation

Import pure code directly; inject every effect. Use a **repository** for endpoint and persistence access, an **application service** when the orchestration must survive another UI, a **view model** for interaction state, and local component state only for presentation that no other component reads.

## Cost

Every injected boundary costs a port declaration, a provider binding and a test double. An interface with one non-effectful implementation is pure cost: it makes the reader jump twice to learn nothing. A repository that exposes more than the operation its consumer calls costs the same and widens the surface a test must stub.

## Consequence of choosing otherwise

A direct import of an effect couples the slice to the network and makes the test reach for a module binding. A view model that owns business orchestration hides a use case behind the UI, so the same rule gets reimplemented when another UI needs it. A repository replaced by a service call inside a component moves the effect into the layer that renders, which the effect rule reports.

## Reversal

Replace an injected dependency with a direct import when the implementation proves stable and effect-free; delete a port whose only implementation is pure. Move orchestration down from a view model into a service without changing the view model's public shape. The policy field for the data boundary is documented in [Configuration](../reference/configuration.md).

## Related

- [DI boundary](../concepts/di-boundary.md) for the port and provider mechanics.
- [Data flow](../concepts/data-flow.md) for the payload path.
- [Example policy](../reference/example-policy.md) for the declaration.
