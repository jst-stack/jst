---
title: Recipes
audience: concept
---

# Recipes

A recipe is a recurring shape with a known file set. When a task matches a recipe, the files and their order are not a design question.

## The recipes

- **http-entity**: transport shape, schema, parser, mapper, repository, service, view model, component, tests.
- **mock-http-ssr**: a mock profile that serves the same fixtures the tests use, safe to run during a server render.
- **persistence-entity**: the http-entity shape with a persister in place of a gateway.
- **stateful-feature**: a feature slice whose view model reads and writes feature state.
- **route-composition**: the route module, its loader and the service wiring.
- **optimistic-mutation**: an action that updates state before the server confirms, with the rollback path.

## How a recipe is used

The integration server returns the recipe text for a named recipe, and the scaffolding command accepts the options the recipe names. That keeps the recipe, the generator options and the tests describing the same file set.

## When a task matches no recipe

Then you are making a decision, and decisions are recorded. Write it in the decisions section with the four headings the template requires, so the next person sees the alternatives that were rejected.
