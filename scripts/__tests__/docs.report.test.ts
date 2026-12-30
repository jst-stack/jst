import { describe, expect, it } from 'vitest'
import { createTree, page } from '../docs/__fixtures__/tree.mjs'
import { run } from '../docs/cli.mjs'
import { EXIT_FAILURE, EXIT_FINDINGS, EXIT_PASS, exitCode, finding, report } from '../docs/report.mjs'

function capture() {
	const out: string[] = []
	const err: string[] = []
	const streams = {
		stderr: { write: (chunk: string) => err.push(chunk) },
		stdout: { write: (chunk: string) => out.push(chunk) },
	} as unknown as typeof process
	return { err, out, streams }
}

const valid = {
	actual: 'the page has no title',
	check: 'structure',
	expected: 'a title',
	repair: 'add the title',
	source: 'docs/index.md',
	subject: 'index.md',
}

describe('docs report', () => {
	it('requires six non-empty fields on every finding', () => {
		for (const key of ['check', 'subject', 'expected', 'actual', 'repair', 'source']) {
			expect(() => finding({ ...valid, [key]: '' })).toThrow(/non-empty string/u)
			expect(() => finding({ ...valid, [key]: undefined })).toThrow(/non-empty string/u)
		}
		expect(finding(valid)).toMatchObject(valid)
	})

	it('exits 0 only for an empty finding list and 2 for a fatal finding', () => {
		const clean = report([], { checks: 1 }, 1, capture().streams)
		expect(clean.ok).toBe(true)
		expect(exitCode(clean)).toBe(EXIT_PASS)
		const found = report([finding(valid)], { checks: 1 }, 1, capture().streams)
		expect(found.ok).toBe(false)
		expect(exitCode(found)).toBe(EXIT_FINDINGS)
		const fatal = report([finding({ ...valid, fatal: true })], { checks: 1 }, 1, capture().streams)
		expect(exitCode(fatal)).toBe(EXIT_FAILURE)
	})

	it('prints exactly one JSON document for --format json', async () => {
		const tree = await createTree({
			'docs/index.md': page('JST documentation', 'reference', 'A single entry point.'),
		})
		try {
			const streams = capture()
			const code = await run(['check', '--root', tree.root, '--only', 'structure', '--format', 'json'], streams.streams) as number
			expect(code).toBe(EXIT_PASS)
			const document = JSON.parse(streams.out.join('')) as { durationMs: number, findings: unknown[], ok: boolean }
			expect(document.ok).toBe(true)
			expect(Array.isArray(document.findings)).toBe(true)
			expect(typeof document.durationMs).toBe('number')
			expect(streams.err).toEqual([])
		}
		finally {
			await tree.dispose()
		}
	})
})
