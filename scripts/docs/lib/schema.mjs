export function validateNode(node, value, pointer, problems, resolve) {
	if (!node || typeof node !== 'object') {
		return
	}
	const lookup = typeof resolve === 'function' ? resolve : () => null
	if (typeof node.$ref === 'string') {
		const target = lookup(node)
		if (target === null) {
			problems.push(`${pointer} points at an unresolved $ref ${node.$ref}`)
			return
		}
		return validateNode(target, value, pointer, problems, lookup)
	}
	if (node.const !== undefined && value !== node.const) {
		problems.push(`${pointer} must be ${JSON.stringify(node.const)}`)
	}
	if (Array.isArray(node.enum) && !node.enum.includes(value)) {
		problems.push(`${pointer} must be one of ${node.enum.map(item => JSON.stringify(item)).join(', ')}`)
	}
	if (Array.isArray(node.anyOf) && node.anyOf.length > 0) {
		const matches = node.anyOf.some(branch => validateNode(branch, value, pointer, [], lookup))
		if (!matches) {
			problems.push(`${pointer} matches no allowed shape`)
		}
	}
	if (node.type !== undefined) {
		const types = Array.isArray(node.type) ? node.type : [node.type]
		const actual = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value
		const matchesType = types.includes(actual) || (types.includes('integer') && Number.isInteger(value))
		if (!matchesType) {
			problems.push(`${pointer} must be of type ${types.join(' or ')}`)
			return
		}
	}
	if (typeof value === 'string') {
		if (typeof node.minLength === 'number' && value.length < node.minLength) {
			problems.push(`${pointer} is shorter than ${node.minLength}`)
		}
	}
	if (typeof value === 'number') {
		if (typeof node.minimum === 'number' && value < node.minimum) {
			problems.push(`${pointer} is below ${node.minimum}`)
		}
		if (typeof node.maximum === 'number' && value > node.maximum) {
			problems.push(`${pointer} is above ${node.maximum}`)
		}
		if (typeof node.exclusiveMinimum === 'number' && value <= node.exclusiveMinimum) {
			problems.push(`${pointer} must exceed ${node.exclusiveMinimum}`)
		}
	}
	if (Array.isArray(value)) {
		if (typeof node.minItems === 'number' && value.length < node.minItems) {
			problems.push(`${pointer} has fewer than ${node.minItems} items`)
		}
		if (node.uniqueItems === true) {
			const seen = new Set(value.map(item => JSON.stringify(item)))
			if (seen.size !== value.length) {
				problems.push(`${pointer} repeats an item`)
			}
		}
		if (node.items) {
			value.forEach((item, index) => validateNode(node.items, item, `${pointer}[${index}]`, problems, lookup))
		}
	}
	if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
		for (const key of node.required ?? []) {
			if (!(key in value)) {
				problems.push(`${pointer} is missing ${key}`)
			}
		}
		const properties = node.properties ?? {}
		for (const [key, child] of Object.entries(value)) {
			if (properties[key] !== undefined) {
				validateNode(properties[key], child, pointer === '' ? key : `${pointer}.${key}`, problems, lookup)
			}
			else if (node.additionalProperties === false) {
				problems.push(`${pointer} does not allow ${key}`)
			}
		}
	}
	return problems.length === 0
}
