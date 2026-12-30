import { readCatalog, REQUIRED_RULE_STATEMENTS } from '../lib/catalog.mjs'
import { ReadFailure } from '../lib/errors.mjs'
import { finding, fromReadFailure } from '../report.mjs'
import { readCommandSources } from '../sources/commands.mjs'
import { readDiagnosticCodes, THIRD_PARTY_FAMILIES } from '../sources/diagnostics.mjs'
import { readRuleSources } from '../sources/rules.mjs'

const INLINE_DISABLE = /eslint-disable(?:-next-line|-line)?/u

function retentionExpired(entry, versions) {
	if (entry.status === 'active') {
		return false
	}
	if (typeof entry.removeAfter !== 'string') {
		return false
	}
	const major = versions[entry.ownerPackage]
	if (typeof major !== 'number') {
		return false
	}
	const target = Number.parseInt(entry.removeAfter.split('.')[0], 10)
	return Number.isFinite(target) && major >= target
}

function majorOf(version) {
	const major = Number.parseInt(String(version).replace(/^\D*/u, '').split('.')[0], 10)
	return Number.isFinite(major) ? major : null
}

export async function checkCoverage(root, shared) {
	const findings = []
	let catalog
	let rules
	let diagnostics
	let commands
	let manifest
	try {
		catalog = await readCatalog(root)
		rules = await readRuleSources()
		diagnostics = await readDiagnosticCodes()
		commands = shared?.commands ?? await readCommandSources(root)
		manifest = await (await import('../lib/errors.mjs')).readJson(`${root}/package.json`, 'package.json', `${root}/package.json`)
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('coverage', error)], counts: {} }
		}
		throw error
	}
	const byId = new Map(catalog.entries.map(entry => [entry.id, entry]))
	const taskNames = new Set(commands.commands.map(item => item.name))
	const versions = {}
	for (const name of [rules.groups.architecture[0]?.package, rules.groups.quality[0]?.package]) {
		if (!name) {
			continue
		}
		const installed = manifest.dependencies?.[name] ?? manifest.devDependencies?.[name]
		versions[name] = majorOf(installed)
	}
	for (const entry of catalog.entries) {
		const check = (subject, expected, actual, repair, source) => findings.push(finding({
			actual,
			check: 'coverage',
			expected,
			repair,
			source,
			subject,
		}))
		if (byId.get(entry.id) !== entry) {
			continue
		}
		const duplicates = catalog.entries.filter(item => item.id === entry.id)
		if (duplicates.length > 1) {
			check(entry.id, 'a unique identifier', `${duplicates.length} entries share this id`, 'remove the duplicate entry from docs/reference/rules.catalog.json', 'docs/reference/rules.catalog.json')
			continue
		}
		if (entry.status !== 'active') {
			if (!entry.supersededBy) {
				check(entry.id, 'a supersededBy that resolves to an active entry', 'no supersededBy field', 'add supersededBy naming the active successor', 'docs/reference/rules.catalog.json')
			}
			else if (byId.get(entry.supersededBy)?.status !== 'active') {
				check(entry.id, 'a supersededBy that resolves to an active entry', `supersededBy does not resolve to an active entry: ${entry.supersededBy}`, 'point supersededBy at an active entry', 'docs/reference/rules.catalog.json')
			}
			if (retentionExpired(entry, versions)) {
				check(entry.id, 'retention within one major release of the owning package', `the retention window expired after ${entry.removeAfter}`, 'remove the entry once the major release ships, or record the retention decision', 'docs/reference/rules.catalog.json')
			}
		}
		for (const statement of REQUIRED_RULE_STATEMENTS) {
			if (typeof entry[statement] !== 'string' || entry[statement].trim() === '') {
				check(entry.id, `the five required statements: ${REQUIRED_RULE_STATEMENTS.join(', ')}`, `missing statement ${statement}`, `add the ${statement} statement to the entry`, 'docs/reference/rules.catalog.json')
			}
		}
		if (typeof entry.command === 'string' && entry.command !== '' && !taskNames.has(entry.command)) {
			check(entry.id, 'a command that exists in the task manifest', `${entry.command} is not a task in package.json`, 'name an existing task in the command field', 'package.json')
		}
		if (INLINE_DISABLE.test(entry.repair ?? '') || INLINE_DISABLE.test(entry.allowed ?? '')) {
			check(entry.id, 'no recommendation of an inline disable', 'the entry recommends an inline eslint disable', 'recommend a scoped exception record instead', 'docs/reference/rules.catalog.json')
		}
	}
	const expectedRules = new Set(rules.all.map(rule => rule.identifier))
	for (const identifier of expectedRules) {
		const entry = byId.get(identifier)
		if (!entry) {
			findings.push(finding({
				actual: 'identifier exported by an installed plugin has no catalog entry',
				check: 'coverage',
				expected: 'rule entry present in docs/reference/rules.catalog.json',
				repair: 'add the entry to docs/reference/rules.catalog.json and run npm run docs:generate',
				source: rules.source,
				subject: identifier,
			}))
			continue
		}
		if (entry.status !== 'active') {
			findings.push(finding({
				actual: `the entry is ${entry.status} but the plugin still exports the identifier`,
				check: 'coverage',
				expected: 'an active entry for an identifier a pinned plugin exports',
				repair: 'mark the entry active or remove the export with the owning package release',
				source: rules.source,
				subject: identifier,
			}))
		}
	}
	for (const identifier of rules.bundle.map(name => `jst/${name}`)) {
		if (!byId.has(identifier)) {
			findings.push(finding({
				actual: 'the compatibility bundle exports a rule with no catalog entry',
				check: 'coverage',
				expected: 'rule entry present in docs/reference/rules.catalog.json',
				repair: 'add the entry to docs/reference/rules.catalog.json and run npm run docs:generate',
				source: rules.bundlePackage,
				subject: identifier,
			}))
		}
	}
	const expectedCodes = new Set(diagnostics.codes)
	for (const code of expectedCodes) {
		if (!byId.has(code)) {
			findings.push(finding({
				actual: 'code from the published diagnostics export has no catalog entry',
				check: 'coverage',
				expected: 'diagnostic entry present in docs/reference/rules.catalog.json',
				repair: 'add the entry to docs/reference/rules.catalog.json and run npm run docs:generate',
				source: diagnostics.source,
				subject: code,
			}))
		}
	}
	for (const family of THIRD_PARTY_FAMILIES) {
		const identifier = `${family.family}/guidelines`
		const matches = catalog.entries.filter(entry => entry.kind === 'third-party' && entry.id.startsWith(`${family.family}/`))
		if (matches.length === 0) {
			findings.push(finding({
				actual: 'documented third-party family has no catalog entry',
				check: 'coverage',
				expected: 'one entry per documented third-party family with the pinned tool version',
				repair: 'add the entry to docs/reference/rules.catalog.json',
				source: 'scripts/docs/sources/diagnostics.mjs',
				subject: identifier,
			}))
		}
	}
	const thirdPartyStyles = catalog.entries.filter(entry => entry.id.startsWith('stylelint/'))
	if (thirdPartyStyles.length === 0) {
		findings.push(finding({
			actual: 'documented third-party family has no catalog entry',
			check: 'coverage',
			expected: 'one entry per documented third-party family with the pinned tool version',
			repair: 'add the entry to docs/reference/rules.catalog.json',
			source: 'scripts/docs/sources/diagnostics.mjs',
			subject: 'stylelint/guidelines',
		}))
	}
	const producible = new Set([...expectedRules, ...expectedCodes, ...rules.bundle.map(name => `jst/${name}`), ...catalog.entries.filter(entry => entry.kind === 'third-party').map(entry => entry.id)])
	for (const entry of catalog.entries) {
		if (producible.has(entry.id)) {
			continue
		}
		if (entry.status === 'renamed' || entry.status === 'retired') {
			continue
		}
		findings.push(finding({
			actual: 'catalog entry that no installed source can produce',
			check: 'coverage',
			expected: 'no catalog entry for an identifier no source emits',
			repair: 'remove the entry or mark it renamed or retired with a supersededBy',
			source: 'docs/reference/rules.catalog.json',
			subject: entry.id,
		}))
	}
	return {
		counts: {
			codes: expectedCodes.size,
			rules: expectedRules.size,
			thirdParty: catalog.entries.filter(entry => entry.kind === 'third-party').length,
		},
		findings,
	}
}
