---
title: Task composition
audience: ai
---

# Task composition

A task that crosses several slices is composed, not inlined. The agent writes the composition explicitly so that ownership stays visible in the diff.

## Wrapped task composition

A wrapped task names the workflow, the slices it touches and the boundary each call crosses. When a workflow needs several slices, the composition belongs in the layer that owns the decision: a route composes features, a service orchestrates repositories, a view model exposes actions. The agent must not move orchestration into a view to avoid a cross-slice import.

## Operation identity

Every asynchronous state transition is potentially overlapping. Reads ignore or cancel a stale outcome when order matters. Mutations serialize, merge, or carry an operation identity so that a late success or failure cannot overwrite newer state.

## Optimistic rollback correlation

An optimistic mutation records the operation identity it belongs to. A rejection or a late response correlates to that identity: if a newer operation has already replaced the projection, the late failure is discarded rather than rolling back the newer state. The view model owns the projection and the rollback presentation.

## What to test

Test two overlapping mutations and an out-of-order rejection in addition to the ordinary success and rollback path. [The concepts page on state](../concepts/state.md) explains where the projection lives, and [data flow](../concepts/data-flow.md) shows the path a payload takes.
