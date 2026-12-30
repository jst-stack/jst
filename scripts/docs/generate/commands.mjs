import { readJson } from '../lib/errors.mjs'
import { code, renderTable } from '../lib/table.mjs'
import { readCommandSources } from '../sources/commands.mjs'

const RECOMMENDED_FLOW = Object.freeze([
	'dev',
	'create:slice',
	'lint:fix',
	'test:unit',
	'lint',
	'check',
	'check:release',
])

const MODE_LABEL = Object.freeze({ fast: 'fast', full: 'full', local: 'local only', release: 'release' })

export async function readCommandNotes(root) {
	return readJson(`${root}/docs/reference/commands.notes.json`, 'command notes', `${root}/docs/reference/commands.notes.json`)
}

export async function generateCommandTable(root) {
	const sources = await readCommandSources(root)
	const notes = await readCommandNotes(root)
	const rows = sources.commands
		.map((item) => {
			const note = notes[item.name] ?? {}
			return [
				code(`npm run ${item.name}`),
				note.when ?? '',
				MODE_LABEL[note.mode] ?? '',
				note.mutates ? 'yes' : 'no',
				item.continuousIntegration ? 'yes' : 'no',
			]
		})
	return renderTable(['Command', 'When to use', 'Fast or full', 'Can change files', 'Runs in CI'], rows)
}

export async function generateRecommendedFlow(root) {
	const sources = await readCommandSources(root)
	const notes = await readCommandNotes(root)
	const rows = RECOMMENDED_FLOW.map((name, index) => {
		const item = sources.commands.find(command => command.name === name)
		return [String(index + 1), code(`npm run ${name}`), item ? (notes[name]?.purpose ?? '') : 'missing task']
	})
	return renderTable(['Step', 'Command', 'Purpose'], rows)
}
