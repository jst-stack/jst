import { execFile } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { describe, expect, it } from 'vitest'
import { readCommandSources } from '../docs/sources/commands.mjs'

const repositoryRoot = resolve(fileURLToPath(new URL('../..', import.meta.url)))
const execFileAsync = promisify(execFile)
const FAST = ['typegen', 'lint', 'doctor', 'test:unit', 'knip', 'check:policy', 'check:projects', 'check:docs']

describe('docs gate wiring', () => {
	it('runs check:docs in the fast set immediately after projects', async () => {
		const sources = await readCommandSources(repositoryRoot)
		const names = sources.gateSteps.map(step => step.name)
		const docs = sources.gateSteps.find(step => step.name === 'docs')
		expect(docs).toBeDefined()
		expect(docs?.script).toBe('check:docs')
		expect(docs?.fast).toBe(true)
		expect(docs?.release).toBe(false)
		expect(names.indexOf('docs')).toBe(names.indexOf('projects') + 1)
		const manifest = JSON.parse(await readFile(resolve(repositoryRoot, 'package.json'), 'utf8')) as { scripts: Record<string, string> }
		expect(manifest.scripts['check:docs']).toContain('scripts/docs/cli.mjs check')
	})

	it('fails the fast gate when the documentation check fails', async () => {
		const root = await mkdtemp(resolve(tmpdir(), 'jst-gate-'))
		try {
			await mkdir(resolve(root, 'scripts'), { recursive: true })
			await copyFile(resolve(repositoryRoot, 'scripts/gate.mjs'), resolve(root, 'scripts/gate.mjs'))
			const scripts: Record<string, string> = {}
			for (const name of FAST) {
				scripts[name] = name === 'check:docs' ? 'node -e "process.exit(1)"' : 'node -e "process.exit(0)"'
			}
			await writeFile(resolve(root, 'package.json'), JSON.stringify({ name: 'gate-fixture', private: true, scripts }))
			const failed = await execFileAsync(process.execPath, [resolve(root, 'scripts/gate.mjs'), '--fast'], { cwd: root }).catch(error => error as { code?: number, stdout?: string })
			expect((failed as { code?: number }).code).toBe(1)
			const stdout = (failed as { stdout: string }).stdout
			const at = stdout.lastIndexOf('{\n\t"ok"')
			const outcome = JSON.parse(stdout.slice(at)) as { ok: boolean, results: { name: string, status: string }[] }
			expect(outcome.ok).toBe(false)
			expect(outcome.results.find(result => result.name === 'docs')?.status).toBe('failed')
		}
		finally {
			await rm(root, { force: true, recursive: true })
		}
	}, 60_000)
})
