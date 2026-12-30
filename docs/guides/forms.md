---
title: Forms
audience: guide
---

# Forms

A form is a boundary: an unvalidated object enters, a decision leaves. Keeping that boundary explicit is the difference between a form that fails loudly and one that fails in a component.

## Shape the data at the boundary

Declare the form shape, validate it in the same module that parses it, and hand the validated value to the service. A component that checks field values has taken over a decision the model should make.

## Where validation lives

- Field shape validation belongs to the parser, next to the schema.
- Business rules belong to the model, and they run after parsing.
- Messages belong to the view model, which turns a failure into props.

## Submission

The submit handler calls a view model action. The action calls the service, and the service decides what a failure means. The component renders the pending and error props it receives, and never talks to a gateway.

## Keep the busy state explicit

A submission in flight is state, so the view model owns it and passes it as a prop. Reading it from a module-level flag is a shared-state mutation, which the quality catalog forbids; the repair is to make it part of the store the view model already reads.

## Verify

```bash
npm run lint
npm run test:unit
```

The quality rules that most often report on a form are the ones about direct runtime effects and shared state mutation. Their identifiers and repairs are the [quality rule catalog](../reference/quality-rules.md).
