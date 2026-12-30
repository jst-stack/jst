---
title: Choosing an architecture layout
audience: decision
---

# Choosing an architecture layout

Should the repository use the layered slice layout or a feature-first layout?

## Criteria

- The layered slice layout is the default: one directory per slice kind, one directory per role inside the slice, and a route that composes.
- A feature-first layout groups every file of a feature together and is chosen when a product's routes map one-to-one to features and the team already organises work that way.
- The deciding factor is whether the rules must be enforced across slice kinds or only inside one feature.

## Recommendation

Keep the default layered slice layout. It is the layout the policy declares, the generator writes and the architecture rules enforce without extra configuration.

## Cost

A feature-first layout needs a policy that declares its role directories and its allowed imports; the default policy does not describe it, so the rule set must be changed through review. Either layout costs a migration when the product outgrows it.

## Consequence of choosing otherwise

A feature-first layout without a policy change leaves the architecture rules unable to place a file, so the diagnostic points at a directory the policy does not declare. Switching layout later moves every file and rewrites every import, which is a release-sized change rather than a refactor.

## Reversal

Record the layout in a decision record and change the policy in one reviewed change, then run the migration command so file names and imports follow. The generator reads the policy, so a declared layout is scaffolded correctly afterwards.

## Related

- [Architecture](../concepts/architecture.md) for the default layout.
- [Configuration](../reference/configuration.md) for the fields that declare it.
- [Example policy](../reference/example-policy.md) for a complete declaration.
