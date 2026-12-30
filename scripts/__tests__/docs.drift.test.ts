import type { CheckResult } from './docs.types'
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { expected as driftedExpected } from '../docs/__fixtures__/drifted-region.mjs'
import { createTree, page } from '../docs/__fixtures__/tree.mjs'
import { checkDrift } from '../docs/check/drift.mjs'

const NL = String.fromCharCode(10)
const repositoryRoot = join(import.meta.dirname, '..', '..')

describe('docs drift check', () => {
	it('passes when every committed region equals its generator output', async () => {
		const result = await checkDrift(repositoryRoot) as CheckResult
		expect(result.findings).toEqual([])
		expect(result.counts.regions).toBeGreaterThan(0)
	}, 60_000)

	it('reports a region whose committed text drifted, naming the region', async () => {
		const workspace = await mkdtemp(join(tmpdir(), 'jst-drift-'))
		try {
			const root = join(workspace, 'js-template')
			await mkdir(root, { recursive: true })
			await cp(join(repositoryRoot, 'docs'), join(root, 'docs'), { recursive: true })
			await cp(join(repositoryRoot, 'package.json'), join(root, 'package.json'))
			await cp(join(repositoryRoot, 'jst.compatibility.json'), join(root, 'jst.compatibility.json'))
			await mkdir(join(root, 'scripts'), { recursive: true })
			await cp(join(repositoryRoot, 'scripts/gate.mjs'), join(root, 'scripts/gate.mjs'))
			await mkdir(join(workspace, 'create-jst'), { recursive: true })
			await writeFile(join(workspace, 'create-jst/package.json'), JSON.stringify({ bin: { 'create-jst': 'cli.mjs', 'jst': 'jst.mjs' }, name: 'create-jst' }))
			await writeFile(join(workspace, 'create-jst/cli.mjs'), `console.log('Usage: create-jst [--dry-run]')${NL}`)
			await writeFile(join(workspace, 'create-jst/jst.mjs'), `console.log('Usage: jst migrate --from <version>')${NL}`)
			const index = join(root, 'docs/index.md')
			const text = await readFile(index, 'utf8')
			await writeFile(index, text.replace('| Start here | Page |', '| Start here | Stale |'))
			const result = await checkDrift(root) as CheckResult
			const match = result.findings.find(finding => finding.subject === driftedExpected.subject)
			expect(match?.check).toBe(driftedExpected.check)
			expect(match?.actual).toContain('differs from the generated content')
			expect(match?.repair).toContain('docs:generate')
		}
		finally {
			await rm(workspace, { force: true, recursive: true })
		}
	}, 60_000)

	it('fails when a generated region is missing from the page that owns it', async () => {
		const tree = await createTree({
			'docs/index.md': page('JST documentation', 'reference', 'No region here.'),
		})
		try {
			const result = await checkDrift(tree.root) as CheckResult
			expect(result.findings.length).toBeGreaterThan(0)
			expect(result.findings.every(finding => finding.check === 'drift')).toBe(true)
		}
		finally {
			await tree.dispose()
		}
	})
})
