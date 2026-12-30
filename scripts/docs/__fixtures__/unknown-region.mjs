import { page, region } from './tree.mjs'

export const pages = {
	'docs/index.md': page('JST documentation', 'reference', `Intro.${String.fromCharCode(10)}${region('made-up-region', 'content')}`),
}

export const expected = {
	check: 'structure',
	subject: 'index.md#docs:generated:made-up-region',
}
