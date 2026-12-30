---
title: Effects
audience: concept
---

# Effects

An effect is anything a pure function cannot do: read the clock, talk to the network, write to storage, touch a browser global. JST keeps effects at the edges of the application, in adapters, and makes every acquisition release its resource.

## One adapter per effect

If a slice needs to fetch, it calls a gateway; to persist, a persister; to touch a browser API, an adapter. The adapter exposes a plain function that returns data or a promise. Callers never see the browser API, which is what lets the same slice run in a server render, a test and the browser.

## Acquisition and release are checked

Every acquired resource must be released on every exit path. The lifecycle rule pairs the acquisition with the release named in the effects catalog and accepts no conditional release. An interval that is sometimes cleared is the same defect as an interval that is never cleared: the exit path you forgot is the one that leaks.

## Effects stay out of render

An effect inside render runs on every render and belongs to no lifecycle. The quality catalog forbids direct runtime effects in components and models; the repair is always to move the call into the adapter that owns it and to call that adapter from the model.

## Module scope is not an effect boundary

Importing a module runs its body. A module that starts a subscription or writes to storage when imported has an effect that no caller ordered. Initialisation belongs to the composition root, and the module exports a function the root calls.

## Server rendering

During a server render there is no window. An adapter that touches one must be behind a client boundary, and shared state must be reset per request; the server rendering codes in the [diagnostic reference](../reference/diagnostics.md) report both conditions.
