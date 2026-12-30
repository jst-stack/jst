---
title: DI boundary
audience: concept
---

# DI boundary

The dependency injection boundary is the line between what a module needs and how it is provided. Crossing it explicitly is what lets the same slice run against a real service, a mock profile and a test stub without editing the slice.

## A module declares needs, never implementations

A repository declares that it needs a gateway. It does not import one. The composition root supplies the gateway, so the repository cannot reach past its declared dependency into a concrete module, and a test can supply a stub without a module-mocking library.

## Imports reveal the boundary

The import-direction rule makes the boundary visible: a downstream layer may import a type from an upstream layer, but never the reverse, and never a concrete adapter in a model or a view. Violations are reported as an architecture diagnostic code, and the repair in the catalog names the layer that should own the dependency.

## Why not a container

A container resolves by string or decorator at runtime, which turns a missing dependency into a startup failure instead of a compile error. JST passes dependencies as parameters, so the compiler proves the wiring and a reader sees it in one file.

## Effect boundaries are separate

Injection decides who supplies a dependency; the effect boundary decides where a browser or network call may appear. The two are checked separately: the adapter owns the effect, and the injection boundary decides who receives the adapter. Read [Effects](effects.md) for the second half.

## Testing consequence

Because the boundary is a plain parameter, a unit test supplies a stub and asserts the call. The [testing guide](../guides/testing.md) lists which layer may substitute what, so a test that reaches further than the boundary is visible in review.
