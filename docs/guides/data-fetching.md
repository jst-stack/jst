---
title: Data fetching
audience: guide
---

# Data fetching

Fetching is an effect, so it lives in an adapter and the slice sees a promise that resolves to a domain model.

## The path to follow

Declare the transport shape, write the parser, write the mapper, then implement the repository so it drives the gateway and returns the mapped model. The [data flow](../concepts/data-flow.md) page shows the whole route and the layer each step belongs to.

## Server rendering

A loader may await a service during a server render only when the adapter is safe on the server. A gateway that calls a relative URL is not. Use an absolute base URL in the adapter and configure it through the policy, or serve the mock profile that the http-entity recipe provides.

## Caching and invalidation

A cache is state, so it is owned by a store or by the loader, never by a component. Invalidation is an action on the same store, which is why the recipes include the invalidate role directory in the slice shape.

## Errors

A failed fetch produces a failure at the repository boundary. The [error handling guide](error-handling.md) explains which layer turns that failure into a user-visible message, and why the component is the last layer to learn about it.

## Verify

```bash
npm run lint:architecture
npm run test:unit
```

The transport-boundary rule is the one that reports a payload escaping the repository. Its identifier and repair are in the [architecture rule catalog](../reference/architecture-rules.md), and the code it emits is in the [diagnostic reference](../reference/diagnostics.md).
