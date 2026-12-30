import { join } from 'node:path'
import { readJson } from './errors.mjs'

export const REQUIRED_RULE_STATEMENTS = Object.freeze(['forbids', 'allowed', 'repair', 'command', 'exception'])

export async function readCatalog(root) {
	const path = join(root, 'docs/reference/rules.catalog.json')
	const catalog = await readJson(path, 'rules catalog', path)
	if (!Array.isArray(catalog.entries)) {
		throw new TypeError('rules catalog declares no entries array')
	}
	return catalog
}
