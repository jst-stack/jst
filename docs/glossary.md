---
title: Glossary
audience: reference
---

# Glossary

Every term these pages rely on is defined here once. The definitions are rendered from a committed term list, and the documentation check verifies that each term is defined once, defined substantively and linked from a page outside this one.

## Terms

<!-- docs:generated:glossary-index -->

### adapter

The module that owns one external effect and exposes it as a plain function the rest of the slice calls.

### aggregate

The entity that owns a cluster of related slices and would become a bottleneck if it kept growing.

### architecture rule

An ESLint rule from the architecture plugin that enforces a structural decision at lint time.

### artifact

The production client and server output produced by the build task and verified by the artifact check.

### budget

A committed numeric ceiling for payload size, rendered work or workflow complexity that the gate enforces.

### catalog

The committed JSON record that is the single source for a class of documentation content.

### composition root

The single module that wires implementations, adapters and side effects for the application.

### contract

A checked agreement between two parts of the system, enforced by a rule or a gate step rather than described in prose.

### diagnostic code

A stable dotted identifier that a check emits so the repair can be looked up without reading the checker.

### domain model

The type a slice owns after transport shapes have been parsed and mapped away.

### exception record

A reviewed, expiring deviation stored in the exception file so the rule keeps its meaning.

### gate

The ordered task set that must pass before a change is accepted, split into fast, full and release sets.

### generated region

A marked block inside a documentation page whose content is produced from a source of truth.

### layer

One of the ordered responsibilities a slice is divided into, from model through route.

### mapper

The function that converts a parsed transport shape into the domain model.

### module boundary

The edge across which only the public API file may be imported.

### policy

The declared configuration that every architecture and quality check reads instead of hardcoding defaults.

### projection

A generated pointer page committed in a package repository that defers to the canonical catalog entry.

### quality rule

An ESLint rule from the quality plugin that enforces component and state hygiene.

### redirect stub

A page left at a moved path that forwards readers to the new location for one release.

### slice

The unit of ownership: one entity, feature, module or widget with its own model, adapters and views.

### source of truth

The single artifact a piece of documentation is generated from, read at build or check time.

### transport shape

The payload type that arrives from the network before it is parsed and mapped.

### view model

The module that derives view state and actions and hands them to a view as props.

<!-- /docs:generated:glossary-index -->

## How a term gets here

A term belongs in the glossary when two pages need it and neither should own the definition. Adding a term means adding a record and a link from the page that uses it; a term that no page links is reported by the documentation check.
