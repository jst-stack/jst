import { checkAgentTools } from '../check/agent-tools.mjs'
import { checkCommands } from '../check/commands.mjs'
import { checkConfiguration } from '../check/configuration.mjs'
import { checkCoverage } from '../check/coverage.mjs'
import { checkDrift } from '../check/drift.mjs'
import { checkEcosystem } from '../check/ecosystem.mjs'
import { checkGlossary } from '../check/glossary.mjs'
import { checkLayers } from '../check/layers.mjs'
import { checkLinks } from '../check/links.mjs'
import { checkProjections } from '../check/projections.mjs'
import { checkRedirects } from '../check/redirects.mjs'
import { checkSkill } from '../check/skill.mjs'
import { checkStructure } from '../check/structure.mjs'
import { checkUsability } from '../check/usability.mjs'
import { ReadFailure } from '../lib/errors.mjs'
import { exitCode, finding, fromReadFailure, report } from '../report.mjs'

const CHECKS = Object.freeze([
	['structure', checkStructure],
	['coverage', checkCoverage],
	['configuration', checkConfiguration],
	['commands', checkCommands],
	['layers', checkLayers],
	['glossary', checkGlossary],
	['agent-tools', checkAgentTools],
	['ecosystem', checkEcosystem],
	['links', checkLinks],
	['redirects', checkRedirects],
	['projections', checkProjections],
	['skill', checkSkill],
	['drift', checkDrift],
	['usability', checkUsability],
])

export async function runCheck(root, options, streams) {
	const started = Date.now()
	const selected = options.only ? CHECKS.filter(([name]) => options.only.includes(name)) : CHECKS
	const findings = []
	const summary = { checks: selected.length, pages: 0 }
	for (const [name, check] of selected) {
		let result
		try {
			result = await check(root, {})
		}
		catch (error) {
			if (error instanceof ReadFailure) {
				findings.push(fromReadFailure(name, error))
				continue
			}
			findings.push(finding({
				actual: String(error && error.message ? error.message : error),
				check: name,
				expected: 'a readable documentation tree',
				fatal: true,
				repair: 'point --root at a directory that holds docs/ and package.json',
				source: String(error && error.path ? error.path : root),
				subject: 'docs tree',
			}))
			continue
		}
		findings.push(...result.findings)
		for (const [key, value] of Object.entries(result.counts ?? {})) {
			if (key === 'pages') {
				summary.pages = value
			}
			else {
				summary[key] = value
			}
		}
	}
	const result = report(findings, summary, Date.now() - started, streams, options.format)
	return exitCode(result)
}
