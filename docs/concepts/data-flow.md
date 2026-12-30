---
title: Data flow
audience: concept
---

# Data flow

A payload travels one fixed route from the network to a component. Every step on that route has a named role, and skipping a step is what the transport-boundary rule rejects.

## The route

1. **Transport shape.** The wire format is declared as a type beside the parser.
2. **Parse.** The parser validates what arrived and rejects what does not satisfy the schema.
3. **Map.** The mapper converts the checked shape into the domain model.
4. **Repository.** The repository drives the gateway, parses, maps and returns the domain model. It returns nothing raw.
5. **Service.** The service combines repositories and stores into one outcome.
6. **View model.** The view model turns the outcome into props and actions.
7. **Component.** The component renders the props.

## Why the shape stops at the boundary

A transport shape is a guess about someone else service. When it leaks into the view, a rename on the server becomes a change in a component. When it stops at the repository, the domain model is the only contract the rest of the application knows.

## The mapper suffix is policy

The accepted mapper suffix is policy, not convention: it comes from the data boundary contract, so a team that names mappers differently sets it once and every check follows. The policy field is documented in [Reference: configuration](../reference/configuration.md) with the module that reads it.

## Failures on the route

A rejected parse is a failure at step two and is reported as a validation result, not an exception thrown at the component. A failed fetch is a failure at step four. The [error handling guide](../guides/error-handling.md) shows which layer turns which failure into what.
