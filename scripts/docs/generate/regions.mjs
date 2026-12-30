import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { replaceRegion } from '../lib/regions.mjs'
import { generateCommandTable, generateRecommendedFlow } from './commands.mjs'
import { generateCompatibilityTable } from './compatibility.mjs'
import { generateConfigurationFields } from './configuration.mjs'
import { generateEcosystem } from './ecosystem.mjs'
import { generateGlossaryIndex } from './glossary.mjs'
import { generateTestLayerTable } from './layers.mjs'
import { generateDiagnostics, generateRules } from './rules.mjs'

const REGIONS = Object.freeze([
	{ name: 'start-here', page: 'index.md', generate: generateStartHere },
	{ name: 'architecture-rules-index', page: 'reference/architecture-rules.md', generate: root => generateRules(root, 'architecture') },
	{ name: 'quality-rules-index', page: 'reference/quality-rules.md', generate: root => generateRules(root, 'quality') },
	{ name: 'diagnostics-index', page: 'reference/diagnostics.md', generate: generateDiagnostics },
	{ name: 'command-table', page: 'reference/commands.md', generate: generateCommandTable },
	{ name: 'recommended-flow', page: 'start/walking-skeleton.md', generate: generateRecommendedFlow },
	{ name: 'configuration-fields', page: 'reference/configuration.md', generate: generateConfigurationFields },
	{ name: 'generator-options', page: 'reference/generators.md', generate: generateGeneratorOptions },
	{ name: 'compatibility-table', page: 'reference/compatibility.md', generate: generateCompatibilityTable },
	{ name: 'ecosystem-table', page: 'concepts/ecosystem.md', generate: generateEcosystem },
	{ name: 'test-layer-table', page: 'guides/testing.md', generate: generateTestLayerTable },
	{ name: 'glossary-index', page: 'glossary.md', generate: generateGlossaryIndex },
	{ name: 'agent-tools', page: 'reference/mcp-tools.md', generate: generateAgentTools },
])

async function generateStartHere() {
	const sections = [
		['Set up a project', 'start/installation.md'],
		['Walk the first slice', 'start/walking-skeleton.md'],
		['Read the architecture rules', 'reference/architecture-rules.md'],
		['Check what changed', 'updates/index.md'],
	]
	const rows = sections.map(([label, path]) => [`[${label}](${path})`, path])
	return ['| Start here | Page |', '| --- | --- |', ...rows.map(row => `| ${row[0]} | \`${row[1]}\` |`)].join('\n')
}

async function generateGeneratorOptions(root) {
	const { readGeneratorSources } = await import('../sources/generator.mjs')
	const sources = await readGeneratorSources(root)
	const rows = []
	for (const command of sources.commands) {
		for (const option of command.options) {
			const flag = option.flag ?? option.short
			rows.push([`\`${command.command}\``, `\`${flag}\``, option.valueHint ?? '', option.description ?? ''])
		}
	}
	const header = ['| Command | Option | Value | Meaning |', '| --- | --- | --- | --- |']
	return [...header, ...rows.map(row => `| ${row.join(' | ')} |`)].join('\n')
}

async function generateAgentTools(root) {
	const { readJsonFile } = await import('../lib/files.mjs')
	const snapshot = await readJsonFile(join(root, 'docs/reference/mcp-tools.json'), 'MCP tool snapshot')
	const header = ['| Tool | Purpose | Required inputs |', '| --- | --- | --- |']
	const rows = snapshot.tools
		.slice()
		.sort((left, right) => left.name.localeCompare(right.name))
		.map(tool => `| \`${tool.name}\` | ${tool.purpose} | ${tool.inputs.join(', ')} |`)
	return [...header, ...rows].join('\n')
}

async function renderRegions(root) {
	const rendered = new Map()
	for (const region of REGIONS) {
		rendered.set(region.name, { content: await region.generate(root), page: region.page })
	}
	return rendered
}

export async function generateAll(root, { check }) {
	const rendered = await renderRegions(root)
	const changed = []
	const drift = []
	const missing = []
	for (const [name, item] of rendered) {
		const path = join(root, 'docs', item.page)
		let text
		try {
			text = await readFile(path, 'utf8')
		}
		catch {
			missing.push({ name, page: item.page })
			continue
		}
		const updated = replaceRegion(text, name, `${item.content}\n`)
		if (updated === null) {
			missing.push({ name, page: item.page })
			continue
		}
		if (updated === text) {
			continue
		}
		if (check) {
			drift.push({ name, page: item.page })
		}
		else {
			await writeFile(path, updated, 'utf8')
			changed.push({ name, page: item.page })
		}
	}
	return { changed, drift, missing, rendered }
}
