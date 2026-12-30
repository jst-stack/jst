---
title: Architecture evolution
audience: concept
---

# Architecture evolution

An architecture survives by being changeable in one place. This page describes how a JST product moves from page-local code to a module and finally to a package without scattering the decision.

## Promote along the ladder

1. Start page-local for a genuinely small route.
2. Promote to a feature when the route gains an independent workflow.
3. Promote related slices to a module when one capability spans routes and the global layer tree loses cohesion.
4. Promote a proven module to `packages/*` when there is real reuse, ownership, build or release pressure.

Microfrontends require independent deployment and an operational host contract. Repository size is not a reason to split.

## Change the policy, not the code

A new role directory, a new entry suffix or a new allowed import belongs in the policy, reviewed through a decision record. A local disable comment is not an architecture change. The procedure is recorded in [adding a rule](../contributing/adding-a-rule.md) and in the [canonical catalog decision](../decisions/canonical-catalog.md).

## Extract a package

```bash
npm run create:package -- orderDomain
```

The generated package keeps one public export, declared dependencies and an acyclic workspace graph. The extraction needs a reviewed decision record, because a package adds a build and release contract to the product.

## Record the reason

A decision that changes a boundary is recorded as a decision record with context, decision, consequences and the alternatives that were considered. [Decision records](../contributing/decision-records.md) describes the template.
