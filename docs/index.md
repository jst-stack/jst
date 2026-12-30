---
title: JST documentation
audience: reference
---

# JST documentation

JST is a React application foundation whose architecture is enforced in the editor, commit hooks, CI, and release checks. Start with the guided path; use reference pages when a diagnostic points to a specific boundary.

## Start here

<!-- docs:generated:start-here -->

| Start here | Page |
| --- | --- |
| [Set up a project](start/installation.md) | `start/installation.md` |
| [Walk the first slice](start/walking-skeleton.md) | `start/walking-skeleton.md` |
| [Read the architecture rules](reference/architecture-rules.md) | `reference/architecture-rules.md` |
| [Check what changed](updates/index.md) | `updates/index.md` |

<!-- /docs:generated:start-here -->

## Sections

- [Start](start/index.md): install, run the gate and build the first slice.
- [Concepts](concepts/index.md): why the rules exist and what they protect.
- [Decisions](decisions/index.md): which construct, dependency style or test level to choose.
- [Guides](guides/index.md): testing, styling, forms, data fetching, errors, performance and accessibility.
- [Reference](reference/index.md): rules, diagnostics, commands, configuration and compatibility.
- [Operations](operations/index.md): deploy, secure and troubleshoot a running product.
- [Contributing](contributing/index.md): add a rule, a fixture, a page or a release.
- [AI](ai/index.md): connect an agent and follow the agent workflow.

## Precedence

When two pages disagree, the stronger level wins. The order, from strongest to weakest:

1. **The executable contract**: the plugin rule registry, the published diagnostics export, the policy schema, the task manifest and the initializer help output. It defines what the gate enforces.
2. **The committed catalogs**: the rule catalog, the configuration field records, the command notes, the glossary terms and the layer map. They carry the prose the executable contract cannot express.
3. **The canonical pages** under `docs/`, including their generated regions. They explain the contract and never contradict it.
4. **The agent skill summary** and the generated pointer pages in package repositories, which restate a canonical entry and defer to it.
5. **Generated references**, which are committed and verified by regeneration and are never edited by hand.

The documentation language is English, matching the existing corpus, and every page is written in it regardless of the language a reader configures in a client.

## Project

- [Why JST](why-jst.md)
- [Roadmap](roadmap.md)
- [Sponsoring JST](sponsorship.md)
- [Maintenance updates](updates/index.md)
- [Glossary](glossary.md)

## Terms used across these pages

[Adapter](glossary.md#adapter), [aggregate](glossary.md#aggregate), [architecture rule](glossary.md#architecture-rule), [artifact](glossary.md#artifact), [budget](glossary.md#budget), [catalog](glossary.md#catalog), [composition root](glossary.md#composition-root), [contract](glossary.md#contract), [diagnostic code](glossary.md#diagnostic-code), [domain model](glossary.md#domain-model), [exception record](glossary.md#exception-record), [gate](glossary.md#gate), [generated region](glossary.md#generated-region), [layer](glossary.md#layer), [mapper](glossary.md#mapper), [module boundary](glossary.md#module-boundary), [policy](glossary.md#policy), [projection](glossary.md#projection), [quality rule](glossary.md#quality-rule), [redirect stub](glossary.md#redirect-stub), [slice](glossary.md#slice), [source of truth](glossary.md#source-of-truth), [transport shape](glossary.md#transport-shape), [view model](glossary.md#view-model).
