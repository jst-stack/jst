import { ReadFailure, readJson, readText } from '../lib/errors.mjs'

function parseGateSteps(source) {
	const start = source.indexOf('const GATE_STEPS = [')
	if (start === -1) {
		return null
	}
	const end = source.indexOf('\n]', start)
	if (end === -1) {
		return null
	}
	const block = source.slice(start, end)
	const steps = []
	for (const line of block.split(/\r?\n/u)) {
		const name = /name:\s*'([^']+)'/u.exec(line)
		const script = /script:\s*'([^']+)'/u.exec(line)
		if (!name || !script) {
			continue
		}
		steps.push({
			fast: /fast:\s*true/u.test(line),
			name: name[1],
			release: /release:\s*true/u.test(line),
			script: script[1],
			subset: /release:\s*true/u.test(line) ? 'release' : /fast:\s*true/u.test(line) ? 'fast' : 'default',
		})
	}
	return steps.length === 0 ? null : steps
}

export async function readCommandSources(root) {
	const manifest = await readJson(`${root}/package.json`, 'package.json', `${root}/package.json`)
	const scripts = manifest.scripts ?? {}
	const names = Object.keys(scripts)
	if (names.length === 0) {
		throw new ReadFailure('package.json scripts', `${root}/package.json`, 'package.json declares no scripts')
	}
	const gateSource = await readText(`${root}/scripts/gate.mjs`, 'scripts/gate.mjs', `${root}/scripts/gate.mjs`)
	const steps = parseGateSteps(gateSource)
	if (!steps) {
		throw new ReadFailure('scripts/gate.mjs GATE_STEPS', `${root}/scripts/gate.mjs`, 'scripts/gate.mjs declares no parseable GATE_STEPS table')
	}
	const stepByScript = new Map()
	for (const step of steps) {
		stepByScript.set(step.script, step)
	}
	const commands = names.sort().map((name) => {
		const step = stepByScript.get(name)
		return {
			command: `npm run ${name}`,
			continuousIntegration: Boolean(step),
			description: scripts[name],
			gateSet: step ? step.subset : null,
			gateStep: step ? step.name : null,
			name,
			script: scripts[name],
		}
	})
	return {
		commands,
		gateSteps: steps,
		source: 'package.json scripts joined with scripts/gate.mjs GATE_STEPS',
	}
}
