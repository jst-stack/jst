import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { checkoutBranch, checkoutState, projectionPage, readProjectionPlan } from '../generate/projections.mjs'
import { ReadFailure } from '../lib/errors.mjs'
import { finding, fromReadFailure } from '../report.mjs'

export function pointerDivergence(entry, text) {
	if (text === projectionPage(entry)) {
		return null
	}
	if (!text.includes(entry.id)) {
		return 'the pointer page does not name the canonical entry'
	}
	if (!text.includes('Edit the catalog')) {
		return 'the pointer page does not say where to edit'
	}
	return 'the pointer page carries content the generator does not produce'
}

export async function checkProjections(root, shared) {
	let plan
	try {
		plan = await readProjectionPlan(root, shared?.workspaceRoot ?? root.replace(/\/js-template$/u, ''))
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('projections', error)], counts: { projections: 0 } }
		}
		throw error
	}
	const findings = []
	let count = 0
	for (const target of plan) {
		if (target.status === 'stale' || target.status === 'out-of-scope') {
			continue
		}
		const state = await checkoutState(target.checkout, target.branch)
		if (state === 'missing' || state === 'unavailable') {
			findings.push(finding({
				actual: state === 'wrong-branch' ? `the projection checkout is on another branch, expected ${target.branch}` : `the projection checkout is ${state}`,
				check: 'projections',
				expected: 'a checkout available for projection verification',
				fatal: true,
				repair: `clone ${target.repository} next to js-template and rerun the check`,
				source: target.checkout,
				subject: target.repository,
			}))
			continue
		}
		if (state !== 'clean') {
			const branch = state === 'wrong-branch' ? await checkoutBranch(target.checkout) : null
			findings.push(finding({
				actual: branch === null ? `the projection checkout is ${state}` : `the projection checkout is on branch ${branch}, expected ${target.branch}`,
				check: 'projections',
				expected: 'a clean checkout on the expected branch',
				repair: 'check out the expected branch or commit the package checkout and rerun the check',
				source: target.checkout,
				subject: target.repository,
			}))
			continue
		}
		for (const entry of target.entries) {
			count += 1
			const name = `${entry.id.split('/')[1]}.md`
			const path = join(target.checkout, 'docs/rules', name)
			if (!existsSync(path)) {
				findings.push(finding({
					actual: 'the generated pointer page is missing',
					check: 'projections',
					expected: 'a committed pointer page for every catalog rule of the package',
					repair: 'run npm run docs:projections in js-template',
					source: `${target.checkout}/docs/rules`,
					subject: entry.id,
				}))
				continue
			}
			const text = await readFile(path, 'utf8')
			const reason = pointerDivergence(entry, text)
			if (reason !== null) {
				findings.push(finding({
					actual: reason,
					check: 'projections',
					expected: 'the pointer page equals the generated pointer for the canonical catalog entry',
					repair: 'run npm run docs:projections in js-template',
					source: `${target.checkout}/docs/rules/${name}`,
					subject: entry.id,
				}))
			}
		}
	}
	return { counts: { projections: count }, findings }
}
