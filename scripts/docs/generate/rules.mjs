import { readCatalog } from '../lib/catalog.mjs'
import { code, renderTable } from '../lib/table.mjs'
import { readDiagnosticCodes } from '../sources/diagnostics.mjs'
import { readRuleSources } from '../sources/rules.mjs'

function ruleRow(entry) {
	return [
		code(entry.id),
		entry.title,
		code(`npm run ${entry.command}`),
		entry.id,
	]
}

function renderRuleIndex(entries) {
	const rows = entries
		.filter(entry => entry.status === 'active')
		.sort((left, right) => left.id.localeCompare(right.id))
		.map(ruleRow)
	return renderTable(['Identifier', 'Prohibition', 'Repair command', 'Anchor'], rows)
}

export async function generateRules(root, packageId) {
	const rules = await readRuleSources()
	const catalog = await readCatalog(root)
	const exported = new Set(rules.groups[packageId].map(item => item.identifier))
	const entries = catalog.entries.filter(entry => exported.has(entry.id))
	return renderRuleIndex(entries)
}

export async function generateDiagnostics(root) {
	const diagnostics = await readDiagnosticCodes()
	const catalog = await readCatalog(root)
	const byId = new Map(catalog.entries.map(entry => [entry.id, entry]))
	const rows = diagnostics.codes.map((code_) => {
		const entry = byId.get(code_)
		const family = code_.split('.')[0]
		return [code(code_), family, entry ? code(`npm run ${entry.command}`) : '', code_]
	})
	return renderTable(['Code', 'Family', 'Repair command', 'Anchor'], rows)
}
