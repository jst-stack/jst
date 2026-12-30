import { dirname } from 'node:path'
import { readProjectionPlan, writeProjections } from '../generate/projections.mjs'
import { generateAll } from '../generate/regions.mjs'
import { ReadFailure } from '../lib/errors.mjs'
import { exitCode, finding, report } from '../report.mjs'

export async function runGenerate(root, options, streams) {
	const started = Date.now()
	const findings = []
	if (options.projections) {
		const workspaceRoot = options.workspaceRoot ?? dirname(root)
		const plan = await readProjectionPlan(root, workspaceRoot)
		const written = await writeProjections(plan, { dryRun: options.check })
		options.onProjections?.(written)
		const skipped = written.filter(item => item.skipped)
		for (const item of skipped) {
			findings.push(finding({
				actual: item.skipped === 'wrong-branch' ? `the checkout is on another branch than the catalog expects` : `the checkout is ${item.skipped}`,
				check: 'projections',
				expected: 'a clean checkout on the branch the ecosystem catalog expects',
				repair: 'check out the expected branch on a clean checkout and rerun npm run docs:projections',
				source: item.checkout,
				subject: `projections ${item.checkout}`,
			}))
		}
	}
	let result
	try {
		result = await generateAll(root, { check: options.check })
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			findings.push(finding({
				actual: error.reason,
				check: 'drift',
				expected: 'a readable source',
				repair: 'install the pinned package or fix the source',
				source: error.source,
				subject: `generate ${error.subject}`,
				fatal: true,
			}))
			const failed = report(findings, { regions: 0 }, Date.now() - started, streams, options.format)
			return exitCode(failed)
		}
		throw error
	}
	for (const item of result.drift) {
		findings.push(finding({
			actual: 'the committed region differs from the generated content',
			check: 'drift',
			expected: 'the committed region equals the generator output',
			repair: 'run npm run docs:generate and commit the result',
			source: `docs/${item.page}`,
			subject: item.name,
		}))
	}
	const reported = report(findings, { regions: result.rendered.size }, Date.now() - started, streams, options.format)
	return exitCode(reported)
}
