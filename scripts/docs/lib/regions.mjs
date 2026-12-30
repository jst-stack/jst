const OPEN = /^<!--\s*docs:generated:([a-z0-9-]+)\s*-->\s*$/u
const CLOSE = /^<!--\s*\/docs:generated:([a-z0-9-]+)\s*-->\s*$/u

export const REGION_NAMES = Object.freeze([
	'start-here',
	'architecture-rules-index',
	'quality-rules-index',
	'diagnostics-index',
	'command-table',
	'recommended-flow',
	'configuration-fields',
	'generator-options',
	'compatibility-table',
	'ecosystem-table',
	'test-layer-table',
	'glossary-index',
	'agent-tools',
])

export function parseRegions(text) {
	const lines = text.split(/\r?\n/u)
	const errors = []
	const regions = []
	const seen = new Set()
	let open = null
	for (const [index, line] of lines.entries()) {
		const lineNumber = index + 1
		const openMatch = OPEN.exec(line)
		const closeMatch = CLOSE.exec(line)
		if (openMatch) {
			if (open) {
				errors.push({ kind: 'nested', line: lineNumber, name: openMatch[1] })
				continue
			}
			if (seen.has(openMatch[1])) {
				errors.push({ kind: 'duplicate', line: lineNumber, name: openMatch[1] })
			}
			open = { index, name: openMatch[1] }
			continue
		}
		if (closeMatch) {
			if (!open) {
				errors.push({ kind: 'unpaired-close', line: lineNumber, name: closeMatch[1] })
				continue
			}
			if (closeMatch[1] !== open.name) {
				errors.push({ kind: 'mismatched', line: lineNumber, name: open.name })
				continue
			}
			seen.add(open.name)
			regions.push({
				content: lines.slice(open.index + 1, index).join('\n'),
				endLine: index,
				name: open.name,
				startLine: open.index,
			})
			open = null
		}
	}
	if (open) {
		errors.push({ kind: 'unpaired-open', line: open.index + 1, name: open.name })
	}
	return { errors, regions }
}

export function unknownRegions(regions, names = REGION_NAMES) {
	return regions.filter(region => !names.includes(region.name))
}

function renderRegion(name, content) {
	const body = content.replace(/\r\n/gu, '\n').replace(/^\n+|\s+$/gu, '')
	const start = `<!-- docs:generated:${name} -->`
	const end = `<!-- /docs:generated:${name} -->`
	const block = body === '' ? [start, end] : [start, '', body, '', end]
	return block.join('\n')
}

export function replaceRegion(text, name, content) {
	const lines = text.split(/\r?\n/u)
	const { regions } = parseRegions(text)
	const region = regions.find(item => item.name === name)
	if (!region) {
		return null
	}
	const replacement = renderRegion(name, content).split('\n')
	return [...lines.slice(0, region.startLine), ...replacement, ...lines.slice(region.endLine + 1)].join('\n')
}
