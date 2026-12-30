---
title: Compatibility
audience: reference
---

# Compatibility

The template, the rule packages, the initializer and the integration server release together. This page lists the pinned ranges from the compatibility manifest, which is also what the release verification reads.

## The pinned versions

<!-- docs:generated:compatibility-table -->

| Subject | Pinned range | Version |
| --- | --- | --- |
| template | v0.4.43 | 0.4.43 |
| node | >=24.15.0 <25 |  |
| npm | >=11 <12 |  |
| pnpm | >=10 <11 |  |
| @jst-stack/eslint-plugin | >=1.1.0 <1.2.0 |  |
| create-jst | >=0.4.0 <0.5.0 |  |

<!-- /docs:generated:compatibility-table -->

## What a pin means

A pinned range is the set of versions the release gate actually proved together. Installing outside the range is allowed and unsupported: the rules may still work, but no release run has proved the combination, and a diagnostic that changed shape is not a defect the maintainers will accept.

## Upgrading

Upgrade the runtime and the packages in one change and let the release gate prove the combination. A partial upgrade is the situation the pins exist to prevent.

## Related

- [Concepts: ecosystem](../concepts/ecosystem.md) for the repository that owns each package.
- [Operations: releases](../operations/releases.md) for the release flow.
- [Updates](../updates/index.md) for what changed between releases.
