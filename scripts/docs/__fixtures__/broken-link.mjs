import { page } from './tree.mjs'

export const pages = {
	'docs/index.md': page('JST documentation', 'reference', 'See [the guide](guides/missing.md) for details.'),
	'docs/guides/index.md': page('Guides', 'guide', 'Guides live here.'),
}

export const expected = {
	check: 'links',
	subject: 'index.md -> guides/missing.md',
}
