---
title: Walk the first slice
audience: start
---

# Walk the first slice

A walking skeleton is one slice that goes all the way from a transport shape to a rendered component, with every layer present and tested. Build it once by hand, then let the generator build the rest.

## The recommended flow

The flow below is the shortest sequence that keeps the gate green while you work. Each step is a task you can run on its own, which matters when a later step fails and you need to know what broke.

<!-- docs:generated:recommended-flow -->

| Step | Command | Purpose |
| --- | --- | --- |
| 1 | `npm run dev` | Start the development server with hot reload. |
| 2 | `npm run create:slice` | Scaffold a slice of the requested kind. |
| 3 | `npm run lint:fix` | Apply ESLint and stylesheet fixes automatically. |
| 4 | `npm run test:unit` | Run the unit and component test suite once. |
| 5 | `npm run lint` | Run ESLint with zero tolerated warnings plus the style and architecture lint checks. |
| 6 | `npm run check` | Run the gate over the selected step set. |
| 7 | `npm run check:release` | Run the release gate and the production audit. |

<!-- /docs:generated:recommended-flow -->

## Build the slice

```bash
npm run create:slice -- entity post --repository --msw
```

The generator writes the layer directories, a test beside each module, and the wiring in the composition root. Read what it created before editing: the spec for which role directory holds which layer is in [Concepts: ownership](../concepts/ownership.md).

## Fill in the layers

1. Declare the transport shape and the schema beside the parser.
2. Write the mapper from the parsed shape to the domain model.
3. Implement the repository so it parses, maps and returns the domain model, never the payload.
4. Add the service that orchestrates.
5. Add the view model that derives props, then the component that renders them.

## Prove it

```bash
npm run lint:architecture
npm run test:unit
npm run check
```

A layer mistake surfaces as a diagnostic code in the `architecture.` family. Look the code up in [Reference: diagnostics](../reference/diagnostics.md) and apply the named repair.

## Next

[Spend the first week](first-week.md) on the parts that are not mechanical: choosing the slice kind and splitting it when it grows.
