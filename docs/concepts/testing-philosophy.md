---
title: Testing philosophy
audience: concept
---

# Testing philosophy

Each layer is tested at its own boundary, with the smallest substitution that proves the behaviour. A test that reaches past its layer is a signal that the layer boundary is wrong.

## Test at the edge you own

A model test substitutes nothing. A mapper test feeds a parsed fixture and asserts the model. A repository test stubs the gateway and asserts one request, one parse, one map. A component test supplies props and asserts rendered output. A route test drives the assembled application and asserts what a user sees.

## Substitution follows the DI boundary

The dependency injection boundary decides what a test may replace: anything supplied through the root may be replaced there, and nothing else may be replaced by reaching into a module. That is why the layer table names an allowed substitution per layer.

## Assert the promise, not the implementation

A repository test asserts that the payload was parsed and mapped, not how many helper functions were called. An assertion on call counts couples the test to the implementation and breaks on every refactor that keeps the promise.

## Fixtures come from the schema

A fixture shape that no schema accepts tests nothing. Fixtures for a repository are the same payloads the mock profile serves, so the mock and the test cannot drift apart.

## The layer table

The table in the [testing guide](../guides/testing.md) is generated from the layer map, which is checked against the installed policy role directories. When a role directory is added to the policy without a test layer, the documentation check reports it.
