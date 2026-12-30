import type { CheckResult } from './docs.types'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createTree, page } from '../docs/__fixtures__/tree.mjs'
import { checkUsability } from '../docs/check/usability.mjs'

const prose = 'This landing page states the answer in enough words that a newcomer can act on it without leaving the page. '.repeat(4)

async function withQuestions(tree: { root: string }, questions: unknown[]) {
	await mkdir(join(tree.root, 'docs/reference'), { recursive: true })
	await writeFile(join(tree.root, 'docs/reference/usability-questions.json'), JSON.stringify({ questions }))
}

describe('docs usability check', () => {
	it('passes when every question resolves within its link budget', async () => {
		const tree = await createTree({
			'docs/index.md': page('JST documentation', 'reference', 'See [the guide](guides/testing.md).'),
			'docs/guides/testing.md': page('Testing', 'guide', prose),
		})
		try {
			await withQuestions(tree, [{ id: 'repository-test', maxLinks: 1, question: 'How do I test a repository?', expectedPage: 'guides/testing.md' }])
			const result = await checkUsability(tree.root) as CheckResult
			expect(result.findings).toEqual([])
			expect(result.counts.usabilityQuestions).toBe(1)
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when the expected landing page does not exist', async () => {
		const tree = await createTree({
			'docs/index.md': page('JST documentation', 'reference', 'Entry point.'),
		})
		try {
			await withQuestions(tree, [{ id: 'deployment', maxLinks: 2, question: 'How do I deploy?', expectedPage: 'operations/deployment.md' }])
			const result = await checkUsability(tree.root) as CheckResult
			expect(result.findings).toHaveLength(1)
			expect(result.findings[0].check).toBe('usability')
			expect(result.findings[0].subject).toBe('deployment')
			expect(result.findings[0].actual).toContain('does not exist')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when the landing page is beyond the link budget', async () => {
		const tree = await createTree({
			'docs/index.md': page('JST documentation', 'reference', 'See [guides](guides/index.md).'),
			'docs/guides/index.md': page('Guides', 'guide', 'See [testing](testing.md).'),
			'docs/guides/testing.md': page('Testing', 'guide', 'See [deployment](../operations/deployment.md).'),
			'docs/operations/deployment.md': page('Deployment', 'operations', prose),
		})
		try {
			await withQuestions(tree, [{ id: 'deployment', maxLinks: 2, question: 'How do I deploy?', expectedPage: 'operations/deployment.md' }])
			const result = await checkUsability(tree.root) as CheckResult
			expect(result.findings).toHaveLength(1)
			expect(result.findings[0].actual).toContain('3 links')
			expect(result.findings[0].expected).toContain('within 2 links')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when the landing page carries no substantive prose', async () => {
		const tree = await createTree({
			'docs/index.md': page('JST documentation', 'reference', 'See [testing](guides/testing.md).'),
			'docs/guides/testing.md': page('Testing', 'guide', 'Short.'),
		})
		try {
			await withQuestions(tree, [{ id: 'repository-test', maxLinks: 2, question: 'How do I test a repository?', expectedPage: 'guides/testing.md' }])
			const result = await checkUsability(tree.root) as CheckResult
			expect(result.findings.map(finding => finding.actual)).toContain('the landing page carries no substantive prose')
		}
		finally {
			await tree.dispose()
		}
	})
})
