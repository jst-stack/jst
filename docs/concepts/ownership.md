---
title: Ownership
audience: concept
---

# Ownership

Ownership answers one question: which file is allowed to know a given thing. Every layer rule in the architecture plugin is a consequence of this page.

## A slice owns its domain

A slice is one entity, feature, module or widget, and it owns the model that describes its domain. Nothing outside the slice imports the model file directly; consumers import the slice public API file. That single rule keeps refactoring local: you can rename, split or re-shape anything inside a slice as long as the public API keeps its promises.

## Roles inside a slice

Each directory in a slice has one role, declared in the policy under the role directories: the model holds decisions, the parser turns an unknown payload into a checked shape, the mapper turns that shape into the domain model, the repository drives the adapter and returns the model, the service orchestrates, the view model derives props, the component renders them.

## What the view may know

Components receive props and render them. They do not import a store, do not perform an effect, and do not know that a network exists. Every dependency a component needs arrives through its props, which is why a component test needs nothing but a props object.

## What the model may know

Models import nothing from the framework and nothing from the browser. If a model needs the current time, a generated identifier or a random value, that value is passed in. This is what makes model tests fast and deterministic.

## The public API file

The public API file in a slice is the only module other slices may import. If two slices need to share a type, the type moves to a shared module rather than being imported across slices. The import contract rule enforces this, and the [architecture rule catalog](../reference/architecture-rules.md) lists the identifiers it can report.

## When ownership is unclear

If you cannot say which slice owns a module, the module is either a new slice or shared infrastructure. Shared infrastructure belongs in a shared directory, which the policy lists explicitly, and it holds no domain knowledge at all.
