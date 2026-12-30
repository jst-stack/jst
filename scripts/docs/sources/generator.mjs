import { execFile } from 'node:child_process'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { promisify } from 'node:util'
import { ReadFailure, readJson } from '../lib/errors.mjs'

const run = promisify(execFile)

const PROBES = [
	{ args: ['--help'], bin: 'create-jst', cwd: 'initializer', label: 'create-jst' },
	{ args: ['mcp', 'setup', '--help'], bin: 'create-jst', cwd: 'initializer', label: 'create-jst mcp setup' },
	{ args: ['--help'], bin: 'jst', cwd: 'initializer', label: 'jst migrate' },
]

function parseOptions(text) {
	const options = []
	for (const line of text.split(/\r?\n/u)) {
		const column = /^\s{2,}(-\S+(?:\s\S+)*?)\s{2,}(\S(?:.*\S)?)\s*$/u.exec(line)
		if (!column) {
			continue
		}
		const flags = [...column[1].matchAll(/(?:^|,\s*)(-{1,2}[a-zA-Z][a-zA-Z-]*)(?:\s+<([^>]+)>)?/gu)]
		if (flags.length === 0) {
			continue
		}
		for (const flag of flags) {
			options.push({
				description: column[2].trim(),
				flag: flag[1].length > 2 ? flag[1] : null,
				short: flag[1].length === 2 ? flag[1] : null,
				valueHint: flag[2] ?? null,
			})
		}
	}
	return options
}

function parseUsageOptions(usage) {
	if (!usage) {
		return []
	}
	const options = []
	for (const match of usage.matchAll(/(?:\[|\s)(--[a-z-]+)(?:\s+<([^>]+)>)?/gu)) {
		options.push({ description: null, flag: match[1], short: null, valueHint: match[2] ?? null })
	}
	return options
}

export async function readGeneratorSources(repoRoot) {
	const dir = join(dirname(repoRoot), 'create-jst')
	const manifest = await readJson(`${dir}/package.json`, 'create-jst/package.json', `${dir}/package.json`)
	const bins = manifest.bin ?? {}
	const commands = []
	for (const probe of PROBES) {
		const relative = bins[probe.bin]
		if (!relative) {
			throw new ReadFailure(`create-jst bin ${probe.bin}`, `${dir}/package.json`, `create-jst declares no bin ${probe.bin}`)
		}
		const entry = `${dir}/${relative}`
		let stdout = ''
		try {
			const result = await run(process.execPath, [entry, ...probe.args], { cwd: dir, maxBuffer: 1024 * 1024 })
			stdout = result.stdout
		}
		catch (error) {
			stdout = (error.stdout ?? '') + (error.stderr ?? '')
			if (!stdout.includes('Usage:')) {
				throw new ReadFailure(`generator help of ${probe.label}`, entry, `cannot read help of ${probe.label}: ${error.message}`)
			}
		}
		const usage = stdout.split(/\r?\n/u).map(line => line.trim()).find(line => line.startsWith('Usage:')) ?? null
		if (usage === null) {
			throw new ReadFailure(`generator usage of ${probe.label}`, entry, `help of ${probe.label} declares no usage line`)
		}
		const declared = parseOptions(stdout)
		const fromUsage = parseUsageOptions(usage).filter(item => !declared.some(option => option.flag === item.flag))
		const sortKey = option => option.flag ?? option.short
		const options = [...declared, ...fromUsage].sort((left, right) => sortKey(left).localeCompare(sortKey(right)))
		if (options.length === 0) {
			throw new ReadFailure(`generator options of ${probe.label}`, entry, `help of ${probe.label} declares no options`)
		}
		commands.push({ command: probe.label, entry, options, usage })
	}
	return { commands, source: 'create-jst bin help output' }
}
