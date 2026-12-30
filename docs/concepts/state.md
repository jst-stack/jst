---
title: State
audience: concept
---

# State

State is the expensive thing to get wrong. JST separates state by how far it travels: local state stays in a component, feature state lives in the store the feature owns, and shared state changes only through the actions the store publishes.

## Who may write

A store publishes setters and actions. Components and view models call them; nobody mutates the store object directly. The quality catalog forbids the direct mutation, and the repair is to use the published action, which keeps updates observable and testable.

## Where state lives

- Component-local state stays in the component and disappears with it.
- Feature state belongs to the slice that owns the feature and is exposed through its public API.
- Shared state lives in the shared layer and is written only by the modules that own the transitions.

## Per-request state on the server

A module-level store survives a server render and is visible to the next request. That is why the server rendering checks require shared state to be reset per request, and why a store created at import time is reported. Create the store in the composition root instead.

## State and props

A view model reads state and produces props. A component receives them. That split is what makes a component test a props test, and it is why the quality rule against shared state mutation has an easy repair: the mutation belongs in the view model that already has the store.

## Testing state

Test transitions on the store itself, not through a component. The [testing guide](../guides/testing.md) explains which layer asserts a transition and which asserts that props follow from it.
