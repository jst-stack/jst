import type { CheckResult } from './docs.types'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { expected as brokenExpected, pages as brokenPages } from '../docs/__fixtures__/broken-link.mjs'
import { createTree, page } from '../docs/__fixtures__/tree.mjs'
import { checkLinks, resolveTarget } from '../docs/check/links.mjs'
import { checkRedirects } from '../docs/check/redirects.mjs'

const NL = String.fromCharCode(10)
const repositoryRoot = join(import.meta.dirname, '..', '..')

describe('docs link check', () => {
	it('resolves relative targets against the page directory', () => {
		expect(resolveTarget('guides/testing.md', '../reference/commands.md')).toBe('reference/commands.md')
		expect(resolveTarget('index.md', 'start/installation.md')).toBe('start/installation.md')
		expect(resolveTarget('guides/testing.md', '#anchor')).toBe('guides/testing.md')
	})

	it('passes on the committed documentation root', async () => {
		const result = await checkLinks(repositoryRoot) as CheckResult
		expect(result.findings).toEqual([])
	}, 60_000)

	it('reports a relative link whose target does not exist', async () => {
		const tree = await createTree(brokenPages)
		try {
			const result = await checkLinks(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === brokenExpected.subject)
			expect(match?.check).toBe(brokenExpected.check)
			expect(match?.actual).toContain('does not exist')
		}
		finally {
			await tree.dispose()
		}
	})

	it('reports a missing anchor and an absolute repository documentation URL', async () => {
		const tree = await createTree({
			'docs/guides/index.md': page('Guides', 'guide', 'Guides live here.'),
			'docs/index.md': page('JST documentation', 'reference', [
				'See [the anchor](guides/index.md#missing-heading).',
				'See [the repository URL](https://github.com/jst-stack/jst/blob/main/docs/guides/index.md).',
			].join(NL)),
		})
		try {
			const result = await checkLinks(tree.root) as CheckResult
			const anchor = result.findings.find(finding => finding.subject.includes('missing-heading'))
			expect(anchor?.actual).toContain('anchor does not exist')
			const absolute = result.findings.find(finding => finding.subject === 'index.md -> https://github.com/jst-stack/jst/blob/main/docs/guides/index.md')
			expect(absolute?.actual).toContain('absolute repository URL')
		}
		finally {
			await tree.dispose()
		}
	})

	it('reports a canonical page no relative link from the index reaches', async () => {
		const tree = await createTree({
			'docs/guides/index.md': page('Guides', 'guide', 'Guides live here.'),
			'docs/index.md': page('JST documentation', 'reference', 'Nothing is linked here.'),
		})
		try {
			const result = await checkLinks(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'guides/index.md')
			expect(match?.actual).toContain('not reachable from docs/index.md')
		}
		finally {
			await tree.dispose()
		}
	})
})

describe('docs redirect check', () => {
	it('passes on the committed redirect map', async () => {
		const result = await checkRedirects(repositoryRoot) as CheckResult
		expect(result.findings).toEqual([])
		expect(result.counts.redirects).toBeGreaterThan(0)
	}, 60_000)

	it('reports a stub without a record and a record without a stub', async () => {
		const tree = await createTree({
			'docs/index.md': page('JST documentation', 'reference', '[Reference](reference/index.md)'),
			'docs/reference/index.md': page('Reference', 'reference', 'Reference pages live here.'),
			'docs/orphan.md': ['---', 'title: Orphan', 'audience: redirect', 'to: reference/index.md', 'removeAfter: 0.5.0', '---', '', '<!-- nothing -->'].join(NL),
		})
		await writeFile(join(tree.root, 'docs/_redirects.json'), JSON.stringify({ redirects: [{ from: 'ghost.md', to: 'reference/index.md', removeAfter: '0.5.0' }] }))
		try {
			const result = await checkRedirects(tree.root) as CheckResult
			expect(result.findings.some(finding => finding.subject.includes('orphan.md'))).toBe(true)
			expect(result.findings.some(finding => finding.subject.includes('ghost.md'))).toBe(true)
		}
		finally {
			await tree.dispose()
		}
	})
})
