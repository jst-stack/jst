import type { CheckResult } from './docs.types'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createTree, page, region } from '../docs/__fixtures__/tree.mjs'
import { checkCommands } from '../docs/check/commands.mjs'
import { generateCommandTable } from '../docs/generate/commands.mjs'

const NL = String.fromCharCode(10)

const scripts = { 'dev': 'vite', 'test:unit': 'vitest run', 'check': 'node scripts/gate.mjs' }
const gate = ['const GATE_STEPS = [', '\t{ name: \'unit\', script: \'test:unit\', fast: true },', '\t{ name: \'check\', script: \'check\' },', ']'].join(NL)

const notes = {
	'check': { purpose: 'Run the gate.', when: 'Before a pull request.', mode: 'full', mutates: false },
	'dev': { purpose: 'Start the dev server.', when: 'Developing locally.', mode: 'local', mutates: false },
	'test:unit': { purpose: 'Run unit tests.', when: 'After a change.', mode: 'fast', mutates: false },
}

async function fixture(commands: Record<string, string>, noteRecords: Record<string, unknown>) {
	const sources = await createTree({})
	const tree = await createTree({
		'docs/index.md': page('JST documentation', 'reference', '[Commands](reference/commands.md)'),
		'docs/reference/commands.md': page('Commands', 'reference', region('command-table', '')),
	})
	await writeFile(join(tree.root, 'package.json'), JSON.stringify({ name: 'fixture', scripts: commands }))
	await mkdir(join(tree.root, 'scripts'), { recursive: true })
	await writeFile(join(tree.root, 'scripts/gate.mjs'), gate)
	await writeFile(join(tree.root, 'docs/reference/commands.notes.json'), JSON.stringify(noteRecords))
	await sources.dispose()
	return tree
}

describe('docs commands check', () => {
	it('passes when every task has a consistent note and the table matches', async () => {
		const tree = await fixture(scripts, notes)
		try {
			const table = await generateCommandTable(tree.root)
			await writeFile(join(tree.root, 'docs/reference/commands.md'), page('Commands', 'reference', region('command-table', table)))
			const result = await checkCommands(tree.root) as CheckResult
			expect(result.findings).toEqual([])
			expect(result.counts.commands).toBe(3)
			expect(result.counts.gateSteps).toBe(2)
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails for a note naming a task package.json removed', async () => {
		const tree = await fixture(scripts, { ...notes, 'removed:task': { purpose: 'Gone.', when: 'Never.', mode: 'local', mutates: false } })
		try {
			const table = await generateCommandTable(tree.root)
			await writeFile(join(tree.root, 'docs/reference/commands.md'), page('Commands', 'reference', region('command-table', table)))
			const result = await checkCommands(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'removed:task')
			expect(match?.actual).toContain('package.json does not declare')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a task has no note', async () => {
		const { dev, ...rest } = notes
		const tree = await fixture(scripts, rest)
		try {
			const table = await generateCommandTable(tree.root)
			await writeFile(join(tree.root, 'docs/reference/commands.md'), page('Commands', 'reference', region('command-table', table)))
			const result = await checkCommands(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'dev')
			expect(match?.actual).toContain('no record in the command notes')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a note mode contradicts the gate table', async () => {
		const tree = await fixture(scripts, { ...notes, 'test:unit': { ...notes['test:unit'], mode: 'local' } })
		try {
			const table = await generateCommandTable(tree.root)
			await writeFile(join(tree.root, 'docs/reference/commands.md'), page('Commands', 'reference', region('command-table', table)))
			const result = await checkCommands(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'test:unit')
			expect(match?.actual).toContain('mode local')
			expect(match?.expected).toContain('fast set')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when the recommended flow names a task the manifest removed', async () => {
		const tree = await fixture(scripts, notes)
		try {
			const table = await generateCommandTable(tree.root)
			await writeFile(join(tree.root, 'docs/reference/commands.md'), page('Commands', 'reference', region('command-table', table)))
			await mkdir(join(tree.root, 'docs/start'), { recursive: true })
			await writeFile(join(tree.root, 'docs/start/walking-skeleton.md'), page('Walking skeleton', 'start', region('recommended-flow', '| 1 | `npm run removed:task` | Gone. |')))
			const result = await checkCommands(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'removed:task')
			expect(match?.actual).toContain('recommended flow names a task')
		}
		finally {
			await tree.dispose()
		}
	})
})
