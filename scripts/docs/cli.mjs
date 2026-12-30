import { resolve } from 'node:path'
import process from 'node:process'
import { runCheck } from './commands/check.mjs'
import { runGenerate } from './commands/generate.mjs'
import { runLinks } from './commands/links.mjs'
import { runRedirects } from './commands/redirects.mjs'
import { EXIT_FAILURE } from './report.mjs'

export const COMMANDS = Object.freeze({
	check: runCheck,
	generate: runGenerate,
	links: runLinks,
	redirects: runRedirects,
})

export const CHECKS_NAMES = Object.freeze([
	'structure',
	'coverage',
	'configuration',
	'commands',
	'layers',
	'glossary',
	'agent-tools',
	'ecosystem',
	'links',
	'redirects',
	'projections',
	'skill',
	'drift',
	'usability',
])

const FLAGS_WITH_VALUE = new Set(['--format', '--root', '--only'])
const FLAGS = new Set(['--check', '--help', '--projections'])

export function parseArguments(argv) {
	const options = { check: false, format: 'pretty', help: false, only: null, projections: false, root: null }
	const rest = []
	for (let index = 0; index < argv.length; index += 1) {
		const argument = argv[index]
		if (argument === '-h') {
			options.help = true
			continue
		}
		if (!argument.startsWith('--')) {
			rest.push(argument)
			continue
		}
		const [flag, inline] = argument.split('=')
		if (!FLAGS.has(flag) && !FLAGS_WITH_VALUE.has(flag)) {
			throw new Error(`unsupported flag: ${flag}`)
		}
		if (FLAGS.has(flag)) {
			if (inline !== undefined) {
				throw new Error(`flag takes no value: ${flag}`)
			}
			if (flag === '--check') {
				options.check = true
			}
			if (flag === '--help') {
				options.help = true
			}
			if (flag === '--projections') {
				options.projections = true
			}
			continue
		}
		const value = inline ?? argv[index + 1]
		if (value === undefined || value.startsWith('--')) {
			throw new Error(`flag requires a value: ${flag}`)
		}
		if (inline === undefined) {
			index += 1
		}
		if (flag === '--format') {
			if (value !== 'pretty' && value !== 'json') {
				throw new Error(`unsupported format: ${value}`)
			}
			options.format = value
		}
		if (flag === '--root') {
			options.root = value
		}
		if (flag === '--only') {
			options.only = value.split(',')
		}
	}
	if (options.only) {
		for (const name of options.only) {
			if (!CHECKS_NAMES.includes(name)) {
				throw new Error(`unsupported check: ${name}`)
			}
		}
	}
	return { command: rest[0] ?? null, options, rest }
}

const USAGE = 'Usage: node scripts/docs/cli.mjs <check|generate|links|redirects> [--format pretty|json] [--check] [--projections] [--only <names>] [--root <dir>]'

export async function run(argv, streams = process) {
	let parsed
	try {
		parsed = parseArguments(argv)
	}
	catch (error) {
		streams.stderr.write(error.message + String.fromCharCode(10) + USAGE + String.fromCharCode(10))
		return EXIT_FAILURE
	}
	const { command, options, rest } = parsed
	if (options.help || command === null) {
		streams.stdout.write(USAGE + String.fromCharCode(10))
		return options.help ? 0 : EXIT_FAILURE
	}
	const handler = COMMANDS[command]
	if (!handler) {
		streams.stdout.write(USAGE + String.fromCharCode(10))
		return EXIT_FAILURE
	}
	if (rest.length > 1) {
		streams.stderr.write(`unexpected argument: ${rest[1]}${String.fromCharCode(10)}${USAGE}${String.fromCharCode(10)}`)
		return EXIT_FAILURE
	}
	const root = options.root ? resolve(options.root) : resolve(import.meta.dirname, '..', '..')
	return handler(root, options, streams)
}

const invoked = process.argv[1] ?? ''
if (invoked.endsWith('cli.mjs')) {
	run(process.argv.slice(2)).then((code) => {
		process.exitCode = code
	}, (error) => {
		process.stderr.write(String(error && error.stack ? error.stack : error) + String.fromCharCode(10))
		process.exitCode = EXIT_FAILURE
	})
}
