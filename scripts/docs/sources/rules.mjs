import { ReadFailure } from '../lib/errors.mjs'

const PACKAGES = [
	{ id: 'architecture', name: '@jst-stack/eslint-plugin-architecture' },
	{ id: 'quality', name: '@jst-stack/eslint-plugin-quality' },
]

const BUNDLE = { id: 'jst', name: '@jst-stack/eslint-plugin' }

async function ruleNames(name) {
	let mod
	try {
		mod = await import(name)
	}
	catch (error) {
		throw new ReadFailure(name, name, `cannot import ${name}: ${error.message}`)
	}
	const plugin = mod.default ?? mod
	const rules = plugin.rules
	if (!rules || typeof rules !== 'object' || Object.keys(rules).length === 0) {
		throw new ReadFailure(name, name, `${name} exports no rule map`)
	}
	return Object.keys(rules).sort()
}

export async function readRuleSources() {
	const groups = {}
	for (const pkg of PACKAGES) {
		groups[pkg.id] = (await ruleNames(pkg.name)).map(name => ({
			identifier: `${pkg.id}/${name}`,
			package: pkg.name,
			packageId: pkg.id,
			rule: name,
		}))
	}
	const bundle = await ruleNames(BUNDLE.name)
	return {
		all: [...groups.architecture, ...groups.quality]
			.sort((left, right) => left.identifier.localeCompare(right.identifier)),
		bundle,
		bundlePackage: BUNDLE.name,
		groups,
		source: PACKAGES.map(pkg => pkg.name).join(', '),
	}
}
