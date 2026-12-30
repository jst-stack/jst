import type { CheckResult } from './docs.types'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createTree, page, region } from '../docs/__fixtures__/tree.mjs'
import { checkEcosystem } from '../docs/check/ecosystem.mjs'

const NL = String.fromCharCode(10)

function table(rows: string[][]) {
	const lines = ['| Repository | Package | Responsibility | Status | Version source |', '| --- | --- | --- | --- | --- |']
	for (const row of rows) {
		lines.push(`| ${row.join(' | ')} |`)
	}
	return lines.join(NL)
}

const catalog = {
	schemaVersion: 1,
	repositories: [
		{ checkout: 'eslint-plugin-architecture', package: '@jst-stack/eslint-plugin-architecture', repository: 'jst-stack/eslint-plugin-architecture', responsibility: 'Architecture rules.', status: 'canonical', versionSource: 'jst.compatibility.json' },
		{ checkout: 'eslint-plugin-quality', package: '@jst-stack/eslint-plugin-quality', repository: 'jst-stack/eslint-plugin-quality', responsibility: 'Quality rules.', status: 'canonical', versionSource: 'jst.compatibility.json' },
	],
}

const manifest = { packages: { '@jst-stack/eslint-plugin-architecture': '>=1.0.0 <1.1.0', '@jst-stack/eslint-plugin-quality': '>=1.0.0 <1.1.0' } }

async function fixture(rows: string[][], records = catalog) {
	const tree = await createTree({
		'docs/concepts/ecosystem.md': page('Ecosystem', 'concept', region('ecosystem-table', table(rows))),
		'docs/index.md': page('JST documentation', 'reference', 'Entry point.'),
	})
	await mkdir(join(tree.root, 'docs/reference'), { recursive: true })
	await writeFile(join(tree.root, 'docs/reference/ecosystem.catalog.json'), JSON.stringify(records))
	await writeFile(join(tree.root, 'jst.compatibility.json'), JSON.stringify(manifest))
	return tree
}

const declared = (row: string[]) => row

describe('docs ecosystem check', () => {
	it('passes when every catalog record has exactly one row', async () => {
		const tree = await fixture([
			declared(['jst-stack/eslint-plugin-architecture', '@jst-stack/eslint-plugin-architecture', 'Architecture rules.', 'canonical', 'jst.compatibility.json']),
			declared(['jst-stack/eslint-plugin-quality', '@jst-stack/eslint-plugin-quality', 'Quality rules.', 'canonical', 'jst.compatibility.json']),
		])
		try {
			const result = await checkEcosystem(tree.root) as CheckResult
			expect(result.findings).toEqual([])
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a catalog record has no row and names the package', async () => {
		const tree = await fixture([
			declared(['jst-stack/eslint-plugin-architecture', '@jst-stack/eslint-plugin-architecture', 'Architecture rules.', 'canonical', 'jst.compatibility.json']),
		])
		try {
			const result = await checkEcosystem(tree.root) as CheckResult
			expect(result.findings).toHaveLength(1)
			expect(result.findings[0].check).toBe('ecosystem')
			expect(result.findings[0].actual).toContain('no row')
			expect(result.findings[0].subject).toContain('jst-stack/eslint-plugin-quality')
			expect(result.findings[0].subject).toContain('eslint-plugin-quality')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a row names a repository the catalog does not declare', async () => {
		const tree = await fixture([
			declared(['jst-stack/eslint-plugin-architecture', '@jst-stack/eslint-plugin-architecture', 'Architecture rules.', 'canonical', 'jst.compatibility.json']),
			declared(['jst-stack/eslint-plugin-quality', '@jst-stack/eslint-plugin-quality', 'Quality rules.', 'canonical', 'jst.compatibility.json']),
			declared(['jst-stack/ghost', '@jst-stack/ghost', 'Not real.', 'canonical', 'jst.compatibility.json']),
		])
		try {
			const result = await checkEcosystem(tree.root) as CheckResult
			expect(result.findings).toHaveLength(1)
			expect(result.findings[0].actual).toContain('does not declare')
			expect(result.findings[0].subject).toBe('jst-stack/ghost')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a package has more than one canonical checkout', async () => {
		const duplicated = {
			schemaVersion: 1,
			repositories: [
				...catalog.repositories,
				{ checkout: 'eslint-plugin-architecture-copy', package: '@jst-stack/eslint-plugin-architecture', repository: 'jst-stack/eslint-plugin-architecture', responsibility: 'A second canonical.', status: 'canonical', versionSource: 'jst.compatibility.json' },
			],
		}
		const tree = await fixture([
			declared(['jst-stack/eslint-plugin-architecture', '@jst-stack/eslint-plugin-architecture', 'Architecture rules.', 'canonical', 'jst.compatibility.json']),
			declared(['jst-stack/eslint-plugin-architecture', '@jst-stack/eslint-plugin-architecture', 'Architecture rules.', 'canonical', 'jst.compatibility.json']),
			declared(['jst-stack/eslint-plugin-architecture', '@jst-stack/eslint-plugin-architecture', 'A second canonical.', 'canonical', 'jst.compatibility.json']),
			declared(['jst-stack/eslint-plugin-quality', '@jst-stack/eslint-plugin-quality', 'Quality rules.', 'canonical', 'jst.compatibility.json']),
		], duplicated)
		try {
			const result = await checkEcosystem(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === '@jst-stack/eslint-plugin-architecture')
			expect(match?.actual).toBe('package @jst-stack/eslint-plugin-architecture has 2 canonical checkouts')
			expect(match?.repair).toContain('mark exactly one record canonical')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a versioned package has no catalog record', async () => {
		const tree = await fixture([
			declared(['jst-stack/eslint-plugin-architecture', '@jst-stack/eslint-plugin-architecture', 'Architecture rules.', 'canonical', 'jst.compatibility.json']),
			declared(['jst-stack/eslint-plugin-quality', '@jst-stack/eslint-plugin-quality', 'Quality rules.', 'canonical', 'jst.compatibility.json']),
		])
		try {
			await writeFile(join(tree.root, 'jst.compatibility.json'), JSON.stringify({ packages: { ...manifest.packages, 'create-jst': '>=0.4.0 <0.5.0' } }))
			const result = await checkEcosystem(tree.root) as CheckResult
			expect(result.findings).toHaveLength(1)
			expect(result.findings[0].subject).toBe('create-jst')
			expect(result.findings[0].actual).toContain('no ecosystem catalog record')
		}
		finally {
			await tree.dispose()
		}
	})
})
