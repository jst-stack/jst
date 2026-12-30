import { page } from './tree.mjs'

export const catalog = {
	schemaVersion: 1,
	source: 'fixture',
	entries: [],
}

export const pages = {
	'docs/reference/diagnostics.md': page('Diagnostics', 'reference', 'Codes live here.'),
	'docs/index.md': page('JST documentation', 'reference', '[Diagnostics](reference/diagnostics.md)'),
}

export const expected = {
	check: 'coverage',
	subject: 'architecture.kernel-dependency',
}
