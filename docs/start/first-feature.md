---
title: First feature
audience: start
---

# First feature

This page is the shortest path from a requirement to a scaffolded slice with its test.

## State the requirement

Write the requirement as one workflow with an owner: what the user does, what the domain must decide, and which external effects are involved. That statement decides the construct: an entity for a reusable domain concept, a feature for one user workflow, a module for a capability spanning several routes.

## Scaffold the boundary

```bash
npm run create:slice -- feature orderDraft --stateful --tests
```

The generator writes the role files the policy expects and refuses to create a file whose role does not belong to the slice kind. Run `npm run create:slice -- --help` to see every option, including `--repository`, `--service`, `--persistence` and `--standalone`.

## Implement inside the generated files

Keep the model pure, put the network call in the repository adapter, parse the payload before mapping it to the domain model, and let the view model derive state and hand props to the view. [The concept pages](../concepts/index.md) explain why each boundary exists.

## Test at the layer you changed

A model change needs a model test, a repository change needs a gateway stub, a component change needs a props-driven component test. The [testing guide](../guides/testing.md) maps every layer to its test type.

## Check and deliver

```bash
npm run lint:fix
npm run check
```

A remaining diagnostic names the rule and the repair. Do not silence it inline: record a reviewed deviation in the exception file or move the responsibility to the layer the rule reports.
