import type { CheckResult, LayerMap } from './docs.types'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createTree, page, region } from '../docs/__fixtures__/tree.mjs'
import { checkLayers } from '../docs/check/layers.mjs'
import { generateTestLayerTable, LAYERS } from '../docs/generate/layers.mjs'
import { parseRegions } from '../docs/lib/regions.mjs'

const repositoryRoot = join(import.meta.dirname, '..', '..')
const committed = JSON.parse(await readFile(join(repositoryRoot, 'docs/guides/testing.layer-map.json'), 'utf8')) as LayerMap

function copyMap(): LayerMap {
	return { layers: committed.layers.map(layer => ({ ...layer })), schemaVersion: 1, source: 'fixture' }
}

async function fixture(mapping: LayerMap) {
	const tree = await createTree({
		'docs/index.md': page('JST documentation', 'reference', '[Testing](guides/testing.md)'),
		'docs/guides/testing.md': page('Testing', 'guide', region('test-layer-table', '')),
	})
	await writeFile(join(tree.root, 'docs/guides/testing.layer-map.json'), JSON.stringify(mapping))
	return tree
}

describe('docs layer map check', () => {
	it('passes when the committed mapping renders its own table', async () => {
		const tree = await fixture(copyMap())
		try {
			const table = await generateTestLayerTable(tree.root)
			await writeFile(join(tree.root, 'docs/guides/testing.md'), page('Testing', 'guide', region('test-layer-table', table)))
			const result = await checkLayers(tree.root) as CheckResult
			expect(result.findings).toEqual([])
			expect(result.counts.layers).toBe(LAYERS.length)
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a documented layer has no mapping row', async () => {
		const mapping = copyMap()
		mapping.layers = mapping.layers.filter((layer: { layer: string }) => layer.layer !== 'parser')
		const tree = await fixture(mapping)
		try {
			const result = await checkLayers(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'parser')
			expect(match?.actual).toContain('no row for the layer')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a row names a role directory the policy does not declare', async () => {
		const mapping = copyMap()
		mapping.layers[0].roleDirectories = [...(mapping.layers[0].roleDirectories ?? []), 'invented']
		const tree = await fixture(mapping)
		try {
			const result = await checkLayers(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject.includes('invented'))
			expect(match?.actual).toContain('the installed policy does not declare')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a row omits the substitution boundary', async () => {
		const mapping = copyMap()
		mapping.layers[1] = { ...mapping.layers[1], mocking: '' }
		const tree = await fixture(mapping)
		try {
			const result = await checkLayers(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === mapping.layers[1].layer && finding.actual.includes('mocking'))
			expect(match).toBeDefined()
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a row substitutes the layer under test', async () => {
		const mapping = copyMap()
		mapping.layers[1] = { ...mapping.layers[1], mocking: 'A stubbed mapper.' }
		const tree = await fixture(mapping)
		try {
			const result = await checkLayers(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === mapping.layers[1].layer && finding.actual.includes('own substitute'))
			expect(match).toBeDefined()
		}
		finally {
			await tree.dispose()
		}
	})

	it('renders the committed table from the committed records', async () => {
		const text = await readFile(join(repositoryRoot, 'docs/guides/testing.md'), 'utf8')
		const rendered = await generateTestLayerTable(repositoryRoot)
		const committed = parseRegions(text).regions.find(item => item.name === 'test-layer-table') as { content: string } | undefined
		expect(committed?.content.trim()).toBe(rendered.trim())
	})
})
