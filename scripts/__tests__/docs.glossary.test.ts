import type { CheckResult } from './docs.types'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createTree, page } from '../docs/__fixtures__/tree.mjs'
import { checkGlossary } from '../docs/check/glossary.mjs'
import { generateGlossaryIndex } from '../docs/generate/glossary.mjs'
import { readGeneratorSources } from '../docs/sources/generator.mjs'

const NL = String.fromCharCode(10)
const repositoryRoot = join(import.meta.dirname, '..', '..')

function terms(list: { definition: string, seeAlso?: string[], term: string }[]) {
	return { schemaVersion: 1, terms: list.map(item => ({ seeAlso: [], ...item })) }
}

async function fixture(records: unknown, glossaryPage: string) {
	const tree = await createTree({
		'docs/glossary.md': glossaryPage,
		'docs/index.md': page('JST documentation', 'reference', 'Read the [glossary](glossary.md#adapter).'),
	})
	await writeFile(join(tree.root, 'docs/glossary.terms.json'), JSON.stringify(records))
	return tree
}

const adapterDefinition = 'The module that owns one external effect and exposes it as a plain function.'

describe('docs glossary check', () => {
	it('passes on the committed glossary', async () => {
		const result = await checkGlossary(repositoryRoot) as CheckResult
		expect(result.findings).toEqual([])
		expect(result.counts.glossaryTerms).toBeGreaterThan(0)
	}, 60_000)

	it('fails when a term is defined twice', async () => {
		const records = terms([
			{ definition: adapterDefinition, term: 'adapter' },
			{ definition: adapterDefinition, term: 'adapter' },
		])
		const tree = await fixture(records, page('Glossary', 'reference', `### adapter${NL}${NL}${adapterDefinition}`))
		try {
			const result = await checkGlossary(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.actual === 'the term is defined more than once')
			expect(match?.subject).toBe('adapter')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when seeAlso names a term the glossary does not define', async () => {
		const records = terms([{ definition: adapterDefinition, seeAlso: ['ghost-term'], term: 'adapter' }])
		const tree = await fixture(records, page('Glossary', 'reference', `### adapter${NL}${NL}${adapterDefinition}`))
		try {
			const result = await checkGlossary(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.actual === 'seeAlso names a term the glossary does not define')
			expect(match?.subject).toBe('adapter')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when no page outside the glossary links the term', async () => {
		const records = terms([{ definition: adapterDefinition, term: 'adapter' }])
		const tree = await createTree({
			'docs/glossary.md': page('Glossary', 'reference', `### adapter${NL}${NL}${adapterDefinition}`),
			'docs/index.md': page('JST documentation', 'reference', 'No link to the term here.'),
		})
		await writeFile(join(tree.root, 'docs/glossary.terms.json'), JSON.stringify(records))
		try {
			const result = await checkGlossary(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.actual === 'no page outside the glossary links the term')
			expect(match?.subject).toBe('adapter')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when the glossary page does not render a term', async () => {
		const records = terms([
			{ definition: adapterDefinition, term: 'adapter' },
			{ definition: 'The layer that turns a parsed payload into a typed value the slice reads.', term: 'mapper' },
		])
		const rendered = await (async () => {
			const tree = await fixture(records, page('Glossary', 'reference', `### adapter${NL}${NL}${adapterDefinition}`))
			const generated = await generateGlossaryIndex(tree.root)
			await tree.dispose()
			return generated
		})()
		expect(rendered).toContain('### mapper')
		const tree = await fixture(records, page('Glossary', 'reference', `### adapter${NL}${NL}${adapterDefinition}`))
		try {
			const result = await checkGlossary(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'mapper' && finding.actual === 'the glossary page does not render the term')
			expect(match?.repair).toContain('docs:generate')
		}
		finally {
			await tree.dispose()
		}
	})

	it('lists every generator option the initializer help declares', async () => {
		interface GeneratorOption { flag: string | null, short: string | null }
		interface GeneratorSource { commands: { command: string, options: GeneratorOption[] }[] }
		const sources = await readGeneratorSources(repositoryRoot) as GeneratorSource
		const page = await readFile(join(repositoryRoot, 'docs/reference/generators.md'), 'utf8')
		for (const command of sources.commands) {
			for (const option of command.options) {
				expect(page).toContain(`| \`${command.command}\` | \`${option.flag ?? option.short}\` |`)
			}
		}
	})
})
