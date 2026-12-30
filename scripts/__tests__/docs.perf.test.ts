import { execFile } from 'node:child_process'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const repositoryRoot = join(import.meta.dirname, '..', '..')
const BUDGET_MS = 10_000

function runCheck(): Promise<string> {
	return new Promise((resolve, reject) => {
		execFile(process.execPath, ['scripts/docs/cli.mjs', 'check', '--format', 'json'], { cwd: repositoryRoot, maxBuffer: 16 * 1024 * 1024 }, (error, stdout) => {
			if (error && !stdout) {
				reject(error)
				return
			}
			resolve(stdout)
		})
	})
}

describe('docs check performance', () => {
	it('completes a full check inside the fast-gate budget and reports a duration', async () => {
		const started = Date.now()
		const stdout = await runCheck()
		const elapsed = Date.now() - started
		const report = JSON.parse(stdout) as { durationMs: number, ok: boolean }
		expect(report.ok).toBe(true)
		expect(typeof report.durationMs).toBe('number')
		expect(report.durationMs).toBeGreaterThan(0)
		expect(elapsed).toBeLessThan(BUDGET_MS)
	}, 60_000)
})
