import type { CheckResult } from './docs.types'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { expected as orphanCodeExpected, pages as orphanCodePages } from '../docs/__fixtures__/orphan-code.mjs'
import { expected as orphanRuleExpected, pages as orphanRulePages } from '../docs/__fixtures__/orphan-rule.mjs'
import { createTree } from '../docs/__fixtures__/tree.mjs'
import { checkCoverage } from '../docs/check/coverage.mjs'
import { pointerDivergence } from '../docs/check/projections.mjs'
import { projectionPage } from '../docs/generate/projections.mjs'

const manifest = {
	devDependencies: { '@jst-stack/eslint-plugin-architecture': '^1.0.0', '@jst-stack/eslint-plugin-quality': '^1.0.0' },
	name: 'fixture',
	scripts: { 'lint:architecture': 'node bin/jst-lint.mjs architecture' },
	version: '0.0.0',
}

async function writeSources(tree: { root: string }, catalog: unknown) {
	await mkdir(join(tree.root, 'docs/reference'), { recursive: true })
	await writeFile(join(tree.root, 'docs/reference/rules.catalog.json'), JSON.stringify(catalog))
	await writeFile(join(tree.root, 'package.json'), JSON.stringify(manifest))
	await mkdir(join(tree.root, 'scripts'), { recursive: true })
	await writeFile(join(tree.root, 'scripts/gate.mjs'), 'const GATE_STEPS = [\n\t{ name: \'lint\', script: \'lint:architecture\', fast: true },\n]\n')
}

const statements = {
	allowed: 'Name the file after its role.',
	command: 'lint:architecture',
	exception: 'Record a scoped exception.',
	forbids: 'A file outside the declared roles.',
	repair: 'Rename the file to its role directory.',
}

describe('docs diagnostics coverage check', () => {
	it('fails for a rule an installed plugin exports with no catalog entry', async () => {
		const tree = await createTree(orphanRulePages)
		try {
			await writeSources(tree, { entries: [], schemaVersion: 1, source: 'fixture' })
			const result = await checkCoverage(tree.root) as CheckResult
			const match = result.findings.find(item => item.subject === orphanRuleExpected.subject)
			expect(match?.check).toBe('coverage')
			expect(match?.actual).toContain('no catalog entry')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails for a diagnostic code the published export emits with no catalog entry', async () => {
		const tree = await createTree(orphanCodePages)
		try {
			await writeSources(tree, { entries: [], schemaVersion: 1, source: 'fixture' })
			const result = await checkCoverage(tree.root) as CheckResult
			const match = result.findings.find(item => item.subject === orphanCodeExpected.subject)
			expect(match?.check).toBe('coverage')
			expect(match?.actual).toContain('published diagnostics export')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails for a retired entry whose retention window expired', async () => {
		const tree = await createTree(orphanCodePages)
		try {
			await writeSources(tree, {
				entries: [
					{
						...statements,
						id: 'architecture/file-contract',
						kind: 'rule',
						ownerPackage: '@jst-stack/eslint-plugin-architecture',
						removeAfter: '0.1.0',
						status: 'retired',
						supersededBy: 'architecture/import-contract',
					},
					{
						...statements,
						id: 'architecture/import-contract',
						kind: 'rule',
						ownerPackage: '@jst-stack/eslint-plugin-architecture',
						status: 'active',
					},
				],
				schemaVersion: 1,
				source: 'fixture',
			})
			const result = await checkCoverage(tree.root) as CheckResult
			const match = result.findings.find(item => item.subject === 'architecture/file-contract' && item.actual.includes('retention'))
			expect(match).toBeDefined()
		}
		finally {
			await tree.dispose()
		}
	})
})

describe('docs projection pointer contract', () => {
	const entry = {
		allowed: 'Name the file after its role.',
		command: 'lint:architecture',
		exception: 'Record a scoped exception.',
		forbids: 'A file outside the declared roles.',
		id: 'architecture/file-contract',
		kind: 'rule',
		ownerPackage: '@jst-stack/eslint-plugin-architecture',
		repair: 'Rename the file to its role directory.',
		status: 'active',
		title: 'File contract',
	}

	it('accepts the generated pointer and rejects a hand-written explanation', () => {
		const generated = projectionPage(entry)
		expect(pointerDivergence(entry, generated)).toBeNull()
		const duplicated = `${generated + String.fromCharCode(10)}## Why this rule exists${String.fromCharCode(10)}${String.fromCharCode(10)}A hand-written explanation.`
		expect(pointerDivergence(entry, duplicated)).toContain('content the generator does not produce')
		expect(pointerDivergence(entry, 'A page with no pointer.')).toContain('does not name the canonical entry')
	})
})
