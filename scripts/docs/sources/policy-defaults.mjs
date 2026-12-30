import { ReadFailure } from '../lib/errors.mjs'

const PACKAGE = '@jst-stack/eslint-plugin-architecture'

function flatten(value, prefix, out) {
	if (Array.isArray(value)) {
		if (value.length === 0) {
			out[prefix] = []
		}
		else if (value.every(item => item === null || typeof item !== 'object')) {
			out[prefix] = [...value]
		}
		else {
			out[prefix] = value.map(item => JSON.parse(JSON.stringify(item)))
		}
		return
	}
	if (value && typeof value === 'object') {
		const keys = Object.keys(value)
		if (keys.length === 0) {
			out[prefix] = {}
			return
		}
		for (const key of keys) {
			flatten(value[key], prefix === '' ? key : `${prefix}.${key}`, out)
		}
		return
	}
	out[prefix] = value
}

export async function readPolicyDefaults() {
	let mod
	try {
		mod = await import(PACKAGE)
	}
	catch (error) {
		throw new ReadFailure(`${PACKAGE} defaultPolicy`, PACKAGE, `cannot import ${PACKAGE}: ${error.message}`)
	}
	const policy = (mod.default ?? mod).defaultPolicy
	if (!policy || typeof policy !== 'object') {
		throw new ReadFailure(`${PACKAGE} defaultPolicy`, PACKAGE, `${PACKAGE} exports no defaultPolicy object`)
	}
	const flat = {}
	flatten(policy, '', flat)
	return { defaults: flat, source: `${PACKAGE} defaultPolicy` }
}
