---
title: Working with AI agents
audience: guide
---

# Working with AI agents

An agent produces a good change in this repository when the task brief names the boundary, and a bad one when it is allowed to invent architecture. This guide states the prompts that work, the sections to load and what the agent must not do.

## Prompts that work

A prompt names the workflow, the layer that owns it and the command that proves it:

```text
Add a feature that lists the user's saved orders. It reads the orders entity
repository through a port, owns the loading and empty states, and renders a
props-driven view. Scaffold the slice, then run the fast gate.
```

A prompt that names only the UI invites the agent to put the network call in the component.

## Sections to load per task kind

| Task kind | Sections |
| --- | --- |
| New entity with a repository | Model first, Ownership, DI boundary, Recipe http-entity |
| Feature with interaction state | Ownership, Pattern choice, Recipe stateful-feature |
| Persistence | Ownership, DI boundary, Recipe persistence-entity |
| Route composition | SOLID check, Ownership, Recipe route-composition |
| Styling change | Styling, Delivery check |
| Repair after a diagnostic | Delivery check, Quality budget |

## What the agent must not do

- Add an inline disable comment for an architecture, naming, effect-boundary, complexity or size rule.
- Raise a budget, a line limit or a complexity threshold.
- Scaffold architecture the policy does not declare, such as a new role directory, without a decision record.
- Inspect linter or framework package internals to reconstruct a convention the generator already writes.

## Reviewing agent output

Review the ownership map first: does each behavior live in the layer that owns the decision? Then review the tests: does each assert the layer it belongs to? Then run the gate. A green gate is necessary and not sufficient, because passing layer-direction lint does not prove the responsibilities are correctly owned. [The agent workflow](../ai/agent-workflow.md) is the loop the agent itself follows.
