import { createRequire } from 'node:module'
import { ReadFailure } from '../lib/errors.mjs'

const PACKAGE = '@jst-stack/eslint-plugin-architecture'

export async function readPolicySchema() {
	let schema
	try {
		const require = createRequire(import.meta.url)
		schema = require(`${PACKAGE}/schema`)
	}
	catch (error) {
		throw new ReadFailure(`${PACKAGE} schema`, `${PACKAGE}/schema`, `cannot read ${PACKAGE}/schema: ${error.message}`)
	}
	const fields = []
	const unresolved = []
	const resolve = (node, pointer) => {
		let current = node
		let guard = 0
		while (current && typeof current === 'object' && typeof current.$ref === 'string') {
			if (guard++ > 32) {
				break
			}
			const target = current.$ref
			if (!target.startsWith('#/')) {
				unresolved.push({ pointer, target })
				return null
			}
			let cursor = schema
			for (const part of target.slice(2).split('/')) {
				cursor = cursor?.[part]
			}
			if (cursor === undefined) {
				unresolved.push({ pointer, target })
				return null
			}
			current = cursor
		}
		return current
	}
	const walk = (node, prefix) => {
		const resolved = resolve(node, prefix || '#')
		if (!resolved || typeof resolved !== 'object') {
			return
		}
		for (const [key, value] of Object.entries(resolved.properties ?? {})) {
			const path = prefix === '' ? key : `${prefix}.${key}`
			const child = resolve(value, path)
			const type = child?.type ?? (child?.anyOf ? 'union' : child?.enum ? 'enum' : 'unknown')
			fields.push({ node: child, path, type })
			if (child?.properties) {
				walk(child, path)
			}
		}
	}
	walk(schema, '')
	return {
		fields: fields.sort((left, right) => left.path.localeCompare(right.path)),
		schema,
		source: `${PACKAGE}/schema/jst-policy.schema.json`,
		unresolved,
	}
}

export function resolveSchemaNode(schema, node) {
	let current = node
	let guard = 0
	while (current && typeof current === 'object' && typeof current.$ref === 'string') {
		if (guard++ > 32) {
			return null
		}
		const target = current.$ref
		if (!target.startsWith('#/')) {
			return null
		}
		let cursor = schema
		for (const part of target.slice(2).split('/')) {
			cursor = cursor?.[part]
		}
		if (cursor === undefined) {
			return null
		}
		current = cursor
	}
	return current ?? null
}
