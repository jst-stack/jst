import { page, region } from './tree.mjs'

export const pages = {
	'docs/index.md': page('JST documentation', 'reference', `Before the region.${String.fromCharCode(10)}${region('start-here', 'stale content')}`),
}

export const expected = {
	check: 'drift',
	subject: 'start-here',
}
