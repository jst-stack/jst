import { page } from './tree.mjs'

export const catalog = {
	schemaVersion: 1,
	source: 'fixture',
	entries: [],
}

export const pages = {
	'docs/reference/architecture-rules.md': page('Architecture rules', 'reference', 'Rules live here.'),
	'docs/index.md': page('JST documentation', 'reference', '[Rules](reference/architecture-rules.md)'),
}

export const expected = {
	check: 'coverage',
	subject: 'architecture/file-contract',
}
