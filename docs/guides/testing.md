---
title: Testing
audience: guide
---

# Testing

A test belongs to the layer it asserts. This guide maps each layer to its test type, what it asserts and what it may substitute, so a test that reaches too far is visible in review.

## The layer table

The table below is generated from the layer map, which is checked against the role directories declared in the installed policy. When a role directory gains a layer, the table gains a row.

<!-- docs:generated:test-layer-table -->

| Layer | Test type | What it asserts | Allowed substitution | File naming |
| --- | --- | --- | --- | --- |
| model | node:test unit | Business decisions, invariants and derived selectors. | No substitution: the model has no dependencies. | <name>.model.ts beside a <name>.model.test.ts |
| mapper | node:test unit | Field-by-field conversion from a parsed transport shape to the domain model. | A parsed fixture payload, never the network. | <name>.mapper.ts beside a <name>.mapper.test.ts |
| parser | node:test unit | Rejection of payloads that do not satisfy the schema. | A schema fixture; no live service. | <name>.parser.ts beside a <name>.parser.test.ts |
| repository adapter | node:test unit | One request issued, one parse performed and one mapped model returned. | A stub gateway that returns a fixture payload. | <name>.repository.ts beside a <name>.repository.test.ts |
| service | node:test unit | Orchestration across adapters and stores, including failure paths. | Stubbed adapters that record their calls. | <name>.service.ts beside a <name>.service.test.ts |
| view model | node:test unit | Derived view state and the actions a view can dispatch. | Stubbed stores and adapters. | <name>.viewModel.ts beside a <name>.viewModel.test.ts |
| component | vitest component test | Rendered output for the props a view model supplies. | Props only; no stores and no network. | <name>.component.tsx beside a <name>.component.test.tsx |
| route | playwright end-to-end test | The user-visible outcome across the assembled application. | The real stack with the documented mock profile. | <name>.route.ts covered by a scenario in e2e/ |

<!-- /docs:generated:test-layer-table -->

## Run the suite you changed

```bash
npm run test:unit
```

The unit suite runs the node tests and the component tests. The end-to-end suite runs against the assembled application and belongs to the release set:

```bash
npm run test:e2e
```

## Model tests substitute nothing

A model test is the cheapest test in the repository because the model imports nothing. If a model test needs a stub, the model has a dependency it should have received as an argument instead.

## Repository tests stub the gateway

A repository test supplies a gateway stub that returns a fixture payload, then asserts that the payload was parsed, mapped and returned as a domain model. Asserting the returned shape rather than the call count keeps the test useful across refactors.

## Component tests supply props

A component test builds a props object and asserts rendered output. If the component needs a store, the component boundary is wrong: the store belongs to the view model, and the view model passes props.

## What a test may not do

A test may not reach into a module to replace a binding, because the injection boundary is where substitution belongs. A test may not disable a rule to compile, because an exception record is the only supported deviation. The [architecture rule catalog](../reference/architecture-rules.md) lists the identifiers that report both.
