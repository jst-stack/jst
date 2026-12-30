import { execFile } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { describe, expect, it } from 'vitest'
import { checkoutBranch, checkoutState } from '../docs/generate/projections.mjs'

const NL = String.fromCharCode(10)
const run = promisify(execFile)

async function git(cwd: string, ...args: string[]) {
	await run('git', ['-c', 'user.email=probe@local', '-c', 'user.name=probe', ...args], { cwd })
}

async function repository(): Promise<string> {
	const root = await mkdtemp(join(tmpdir(), 'jst-projection-checkout-'))
	await git(root, 'init', '-q', '-b', 'main')
	await writeFile(join(root, 'README.md'), `# probe${NL}`)
	await git(root, 'add', '.')
	await git(root, 'commit', '-q', '-m', 'probe')
	return root
}

describe('docs projection checkout state', () => {
	it('reports clean, dirty, wrong-branch and detached checkouts', async () => {
		const root = await repository()
		try {
			expect(await checkoutState(root, 'main')).toBe('clean')
			expect(await checkoutState(root, 'release')).toBe('wrong-branch')
			expect(await checkoutBranch(root)).toBe('main')
			await git(root, 'checkout', '-q', '-b', 'release')
			expect(await checkoutState(root, 'release')).toBe('clean')
			expect(await checkoutState(root, 'main')).toBe('wrong-branch')
			await writeFile(join(root, 'README.md'), `changed${NL}`)
			expect(await checkoutState(root, 'release')).toBe('dirty')
			await git(root, 'checkout', '-q', '--', '.')
			await git(root, 'checkout', '-q', '--detach')
			expect(await checkoutState(root, 'release')).toBe('detached')
		}
		finally {
			await rm(root, { force: true, recursive: true })
		}
	}, 30_000)

	it('reports a missing checkout and a checkout without a branch', async () => {
		expect(await checkoutState(join(tmpdir(), 'jst-projection-checkout-absent'))).toBe('missing')
		expect(await checkoutBranch(join(tmpdir(), 'jst-projection-checkout-absent'))).toBeNull()
	})
})
