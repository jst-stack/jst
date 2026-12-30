---
title: Adding a rule
audience: contributing
---

# Adding a rule

A rule is a claim about code that has not been written yet, so it ships with a fixture, a catalog entry, a projection and a test in the same change.

## The checklist

1. Write the violating fixture and the satisfying fixture first.
2. Implement the rule in the plugin and register it in the plugin's rule registry.
3. Give the rule a stable diagnostic code with five statements: what it forbids, what is allowed, how to repair, which command reports it, and which exception is possible.
4. Add the rule entry to `docs/reference/rules.catalog.json` with the canonical identifier and the five statements.
5. Run `npm run docs:generate` so the rule index and the diagnostics index include it, then commit the regenerated regions.
6. Add the test that asserts the violating fixture reports the code and the satisfying fixture does not.
7. Run `npm run docs:projections` so the package rule page points at the canonical entry.
8. Update `jst.compatibility.json` when the rule changes the supported package range.
9. Synchronize the compatibility bundle repository so `eslint-plugin-jst` re-exports the rule.
10. Add a decision record when the rule changes a boundary a product may already rely on.

## Changing a policy field

A new policy field is a schema change, a documentation record and a consumer record in the same change. The schema gains the field, `docs/reference/configuration.fields.json` gains the meaning, the example and the default, and `configuration.consumers.json` names the module that reads it. The documentation check fails when a field has no record, when a record has no default in the installed policy, and when a record names a consumer module that does not exist.

## Never

Do not add a waiver to the documentation check, do not silence a rule inline, and do not edit the generated regions by hand.
