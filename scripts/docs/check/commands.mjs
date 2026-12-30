import { readCommandNotes } from '../generate/commands.mjs'
import { ReadFailure } from '../lib/errors.mjs'
import { loadPage } from '../lib/pages.mjs'
import { finding, fromReadFailure } from '../report.mjs'
import { readCommandSources } from '../sources/commands.mjs'

const MODES = Object.freeze(['fast', 'full', 'local', 'release'])
const REQUIRED = Object.freeze(['purpose', 'when'])
const REQUIRED_COLUMNS = Object.freeze(['Command', 'When to use', 'Fast or full', 'Can change files', 'Runs in CI'])

export async function checkCommands(root) {
	let sources
	let notes
	try {
		sources = await readCommandSources(root)
		notes = await readCommandNotes(root)
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('commands', error)], counts: { commands: 0 } }
		}
		throw error
	}
	const findings = []
	const byName = new Map(sources.commands.map(item => [item.name, item]))
	for (const item of sources.commands) {
		const note = notes[item.name]
		if (!note) {
			findings.push(finding({
				actual: 'task has no record in the command notes',
				check: 'commands',
				expected: 'one record per task in docs/reference/commands.notes.json',
				repair: 'add the record with purpose, when, mode and mutates',
				source: 'docs/reference/commands.notes.json',
				subject: item.name,
			}))
			continue
		}
		for (const key of REQUIRED) {
			if (typeof note[key] !== 'string' || note[key].trim() === '') {
				findings.push(finding({
					actual: `the record has no ${key}`,
					check: 'commands',
					expected: `a non-empty ${key} for every task`,
					repair: `complete the ${key} field in docs/reference/commands.notes.json`,
					source: 'docs/reference/commands.notes.json',
					subject: item.name,
				}))
			}
		}
		if (!MODES.includes(note.mode)) {
			findings.push(finding({
				actual: `the record declares mode ${String(note.mode)}`,
				check: 'commands',
				expected: `mode one of ${MODES.join(', ')}`,
				repair: 'set mode to one of the declared values',
				source: 'docs/reference/commands.notes.json',
				subject: item.name,
			}))
		}
		if (typeof note.mutates !== 'boolean') {
			findings.push(finding({
				actual: 'the record declares no boolean mutates flag',
				check: 'commands',
				expected: 'a boolean mutates flag',
				repair: 'set mutates to true or false',
				source: 'docs/reference/commands.notes.json',
				subject: item.name,
			}))
		}
	}
	for (const name of Object.keys(notes)) {
		if (!byName.has(name)) {
			findings.push(finding({
				actual: 'command note for a task package.json does not declare',
				check: 'commands',
				expected: 'no note for a task absent from the task manifest',
				repair: 'remove the stale note from docs/reference/commands.notes.json',
				source: 'package.json',
				subject: name,
			}))
		}
	}
	for (const step of sources.gateSteps) {
		const note = notes[step.script]
		const expectedMode = step.release ? 'release' : (step.fast ? 'fast' : 'full')
		if (!note) {
			continue
		}
		if (note.mode !== expectedMode) {
			findings.push(finding({
				actual: `the note declares mode ${note.mode}`,
				check: 'commands',
				expected: `the gate declares the step in the ${expectedMode} set`,
				repair: `set mode to ${expectedMode} in docs/reference/commands.notes.json`,
				source: 'scripts/gate.mjs',
				subject: step.script,
			}))
		}
	}
	const page = await loadPage(root, 'reference/commands.md')
	if (page === null) {
		findings.push(finding({
			actual: 'the command page does not exist',
			check: 'commands',
			expected: 'a command reference page',
			repair: 'create docs/reference/commands.md with the command-table region',
			source: 'docs/reference/commands.md',
			subject: 'reference/commands.md',
		}))
		return { counts: { commands: sources.commands.length }, findings }
	}
	const header = page.body.split(/\r?\n/u).find(line => line.startsWith('| Command'))
	if (!header) {
		findings.push(finding({
			actual: 'the command page carries no command table header',
			check: 'commands',
			expected: `a table with columns ${REQUIRED_COLUMNS.join(', ')}`,
			repair: 'add the generated command-table region to docs/reference/commands.md',
			source: 'docs/reference/commands.md',
			subject: 'reference/commands.md',
		}))
	}
	else {
		for (const column of REQUIRED_COLUMNS) {
			if (!header.includes(column)) {
				findings.push(finding({
					actual: `the table header omits ${column}`,
					check: 'commands',
					expected: 'all declared columns in the command table',
					repair: 'regenerate the region with npm run docs:generate',
					source: 'docs/reference/commands.md',
					subject: 'reference/commands.md',
				}))
			}
		}
		if (!page.body.includes('Runs in CI')) {
			findings.push(finding({
				actual: 'the page never states whether a command runs in CI',
				check: 'commands',
				expected: 'a continuous integration statement for every documented command',
				repair: 'regenerate the region with npm run docs:generate',
				source: 'docs/reference/commands.md',
				subject: 'reference/commands.md',
			}))
		}
	}
	const flow = await loadPage(root, 'start/walking-skeleton.md')
	if (flow !== null) {
		const names = new Set()
		for (const match of flow.body.matchAll(/`npm run ([\w:-]+)`/gu)) {
			names.add(match[1])
		}
		for (const name of names) {
			if (byName.has(name)) {
				continue
			}
			findings.push(finding({
				actual: 'the recommended flow names a task package.json does not declare',
				check: 'commands',
				expected: 'every recommended-flow step resolving to a declared task',
				repair: 'remove the step from RECOMMENDED_FLOW in scripts/docs/generate/commands.mjs',
				source: 'docs/start/walking-skeleton.md',
				subject: name,
			}))
		}
	}
	return { counts: { commands: sources.commands.length, gateSteps: sources.gateSteps.length }, findings }
}
