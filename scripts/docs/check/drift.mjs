import { generateAll } from '../generate/regions.mjs'
import { ReadFailure } from '../lib/errors.mjs'
import { finding, fromReadFailure } from '../report.mjs'

export async function checkDrift(root) {
	try {
		const { drift, missing, rendered } = await generateAll(root, { check: true })
		const findings = [
			...drift.map(item => finding({
				actual: 'the committed region differs from the generated content',
				check: 'drift',
				expected: 'the committed region equals the generator output',
				repair: 'run npm run docs:generate and commit the result',
				source: `docs/${item.page}`,
				subject: item.name,
			})),
			...missing.map(item => finding({
				actual: 'the page that owns the generated region does not carry its markers',
				check: 'drift',
				expected: 'every generated region present on the page that owns it',
				repair: `add the region markers to docs/${item.page}`,
				source: `docs/${item.page}`,
				subject: item.name,
			})),
		]
		return { counts: { regions: rendered.size }, findings }
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('drift', error)], counts: { regions: 0 } }
		}
		throw error
	}
}
