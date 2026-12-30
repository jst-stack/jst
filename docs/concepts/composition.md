---
title: Composition
audience: concept
---

# Composition

The composition root is the one module that knows which concrete implementation satisfies which need. Everything else receives what it needs as a parameter.

## What the root does

- Constructs adapters for the effects the application uses.
- Creates the stores and the services, passing the adapters in.
- Registers routes and their loaders, supplying the services.
- Performs the explicit initialisation that module scope is forbidden to do.

## What the root must not do

The root holds no business decision. If a rule about a domain appears in the root, it belongs in a model or a service, and the root only passes the result. The root also must not be imported by anything below it, so the wiring cannot leak into the layers it wires.

## One root per application, one per test

A test constructs its own root with the stubs it wants. This is what makes integration tests short: build a root with a stub gateway, call a service, assert the outcome. The unit suite already contains this pattern; the [testing guide](../guides/testing.md) lists the layers involved.

## Server rendering

Each request builds its own root, which is how per-request state stays per-request. A root reused across requests is the defect behind the server rendering diagnostic about shared state.

## Where the wiring is checked

The import contract forbids a lower layer from importing the root, and the dead-code check reports wiring that no route reaches, which is how an unwired slice is discovered before a reviewer finds it.
