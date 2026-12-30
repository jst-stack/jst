import { spawn } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import process from 'node:process'

const GATE_STEPS = [
	{ name: 'typegen', script: 'typegen', fast: true },
	{ name: 'lint', script: 'lint', fast: true },
	{ name: 'doctor', script: 'doctor', fast: true },
	{ name: 'unit', script: 'test:unit', fast: true },
	{ name: 'dead-code', script: 'knip', fast: true },
	{ name: 'consistency', script: 'check:policy', fast: true },
	{ name: 'projects', script: 'check:projects', fast: true },
	{ name: 'docs', script: 'check:docs', fast: true },
	{ name: 'build', script: 'build' },
	{ name: 'budgets', script: 'lint:budgets' },
	{ name: 'artifact', script: 'lint:artifact' },
	{ name: 'e2e', script: 'test:e2e', release: true },
]

const args = new Set(process.argv.slice(2))
const selected = selectSteps(args)
const root = process.cwd()
const manifest = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'))
const results = []
for (const step of selected) {
	if (typeof manifest.scripts?.[step.script] !== 'string') {
		results.push({ name: step.name, script: step.script, status: 'missing' })
		continue
	}
	const code = await run('npm', ['run', step.script], root)
	results.push({ code, name: step.name, script: step.script, status: code === 0 ? 'passed' : 'failed' })
}
const failed = results.filter(result => result.status !== 'passed')
console.log(JSON.stringify({ ok: failed.length === 0, results }, null, '\t'))
if (failed.length > 0) {
	process.exitCode = 1
}

function selectSteps(flags) {
	if (flags.has('--projects-only')) {
		return GATE_STEPS.filter(step => step.name === 'projects')
	}
	if (flags.has('--release')) {
		return GATE_STEPS
	}
	const steps = GATE_STEPS.filter(step => step.release !== true)
	if (flags.has('--fast')) {
		return steps.filter(step => step.fast === true)
	}
	return steps
}

function run(command, commandArgs, cwd) {
	return new Promise((resolvePromise, reject) => {
		const child = spawn(command, commandArgs, { cwd, shell: process.platform === 'win32', stdio: 'inherit' })
		child.once('error', reject)
		child.once('close', code => resolvePromise(code ?? 1))
	})
}
