---
title: Example policy
audience: reference
---

# Example policy

The policy file is the single declaration of the repository layout the architecture plugin enforces. This page shows one complete reviewed file and explains why each block is there. Every field is documented in [Configuration](configuration.md); the schema is published as `jst-stack/eslint-plugin-architecture/schema/jst-policy.schema.json.

## The file

```ts
import { defineConfig } from '@jst-stack/eslint-plugin'

export default defineConfig({
	architecture: {
		containerFiles: ['src/app/container/container.composition.ts'],
		decisionDirectory: 'docs/decisions',
	},
	files: {
		roleDirectories: {
			entry: 'entry',
			model: 'model',
			repository: 'repository',
			service: 'services',
			viewModel: 'viewModel',
			component: 'ui',
		},
		sliceDirectories: {
			entities: ['src/entities'],
			features: ['src/features'],
			modules: ['src/modules'],
			pages: ['src/pages'],
			widgets: ['src/widgets'],
		},
	},
	contracts: {
		dataBoundary: { schemaImport: 'zod' },
		ssr: { enabled: false },
		suppressions: { file: 'jst-exceptions.json' },
	},
	exceptions: [],
	styles: { moduleExtension: 'css' },
})
```

## Why each block exists

- `architecture` names the composition root and the decision directory the checks read. `files` declares the layout: a role directory belongs to exactly one layer, and the layer map in the [testing guide](../guides/testing.md) assigns a test type to that layer.
- `contracts` turns on the boundary contracts that are not expressible as a single import rule. `contracts.ssr.enabled` stays `false` until the product renders on the server.
- `exceptions` is the only accepted place for a reviewed deviation. An inline disable comment is a finding, not an exception. See the [exception record](../glossary.md#exception-record) definition.
- `styles` names the stylesheet extension the styles check reads, so a project that adopts Sass declares it here instead of in a lint config.

## Changing it

Change the file, run `npm run check`, and record a [decision record](../contributing/decision-records.md) when the change moves a boundary. A new role directory, a new entry suffix or a new allowed import is an architecture change, not a local preference.

## Related

- [Configuration](configuration.md): every field, its default and the modules that read it.
- [Architecture rules](architecture-rules.md): the rules the policy configures.
- [Choosing an architecture](../decisions/choosing-an-architecture.md): when the layout itself should change.

