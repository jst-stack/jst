---
title: Concepts
audience: concept
---

# Concepts

These pages explain the model behind the rules. Read them when a rule seems arbitrary, or when you need to decide something the rules do not cover.

## The pages

- [Ownership](ownership.md): what a slice owns and where each responsibility lives.
- [DI boundary](di-boundary.md): why implementations are injected instead of imported.
- [Effects](effects.md): why every external effect has an adapter.
- [Data flow](data-flow.md): the exact path a payload takes from the network to a component.
- [State](state.md): where shared state lives and who may write it.
- [Composition](composition.md): the single root that wires everything.
- [Testing philosophy](testing-philosophy.md): which layer each kind of test belongs to.
- [Ecosystem](ecosystem.md): which repository owns which package.
- [Proofs](proofs.md): how a rule proves it still works.
- [Recipes](recipes.md): the recurring shapes and their files.
- [Architecture](architecture.md): the layer order the rules enforce.
- [Architecture evolution](architecture-evolution.md): how a slice becomes a module and a package.
- [Enforcement model](enforcement-model.md): how a decision becomes a check.

## Terms used across these pages

Each term links to its definition in the glossary. Use the glossary when a page introduces a word you cannot yet place.

[Adapter](../glossary.md#adapter), [aggregate](../glossary.md#aggregate), [architecture rule](../glossary.md#architecture-rule), [artifact](../glossary.md#artifact), [budget](../glossary.md#budget), [catalog](../glossary.md#catalog), [composition root](../glossary.md#composition-root), [contract](../glossary.md#contract), [diagnostic code](../glossary.md#diagnostic-code), [domain model](../glossary.md#domain-model), [exception record](../glossary.md#exception-record), [gate](../glossary.md#gate), [generated region](../glossary.md#generated-region), [layer](../glossary.md#layer), [mapper](../glossary.md#mapper), [module boundary](../glossary.md#module-boundary), [policy](../glossary.md#policy), [projection](../glossary.md#projection), [quality rule](../glossary.md#quality-rule), [redirect stub](../glossary.md#redirect-stub), [slice](../glossary.md#slice), [source of truth](../glossary.md#source-of-truth), [transport shape](../glossary.md#transport-shape), [view model](../glossary.md#view-model).

## How to read a rule

Every rule in the catalog states five things: what it forbids, what it allows, how to repair a violation, which command proves the repair, and what counts as an exception. A rule without those five statements is not documented, and the documentation check fails.
