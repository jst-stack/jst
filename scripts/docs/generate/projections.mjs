import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { readEcosystem } from '../check/ecosystem.mjs'
import { readCatalog } from '../lib/catalog.mjs'
import { readRuleSources } from '../sources/rules.mjs'

const run = promisify(execFile)

const PROJECTION_TARGETS = Object.freeze([
	{ packageId: 'architecture', checkout: 'eslint-plugin-architecture', repository: 'jst-stack/eslint-plugin-architecture' },
	{ packageId: 'quality', checkout: 'eslint-plugin-quality', repository: 'jst-stack/eslint-plugin-quality' },
	{ packageId: 'jst', checkout: 'eslint-plugin-jst', repository: 'jst-stack/eslint-plugin' },
])

export function projectionPage(entry) {
	return [
		'<!-- docs:generated:package-rule-projection -->',
		`# ${entry.id}`,
		'',
		entry.title,
		'',
		`- Identifier: ${entry.id}`,
		`- Prohibition: ${entry.forbids}`,
		`- Repair command: npm run ${entry.command}`,
		`- Canonical entry: https://github.com/jst-stack/jst/blob/main/docs/reference/${entry.id.startsWith('quality/') ? 'quality-rules' : 'architecture-rules'}.md#${entry.id.replace('/', '')}`,
		`- Owning package: ${entry.ownerPackage}`,
		'',
		'This page is generated from js-template/docs/reference/rules.catalog.json. Edit the catalog and run npm run docs:generate in the template repository.',
		'',
	].join('\n')
}

export async function readProjectionPlan(root, workspaceRoot) {
	const sources = await readRuleSources()
	const catalog = await readCatalog(root)
	const { catalog: ecosystem } = await readEcosystem(root)
	const byId = new Map(catalog.entries.map(entry => [entry.id, entry]))
	const plan = []
	for (const target of PROJECTION_TARGETS) {
		const record = ecosystem.repositories.find(item => item.checkout === target.checkout)
		const checkout = join(workspaceRoot, target.checkout)
		const identifiers = target.packageId === 'jst'
			? sources.bundle.map(name => `jst/${name}`)
			: sources.groups[target.packageId].map(item => item.identifier)
		plan.push({
			branch: record?.branch ?? null,
			checkout,
			identifiers,
			packageId: target.packageId,
			repository: target.repository,
			status: record?.status ?? 'missing',
			entries: identifiers.map(identifier => byId.get(identifier)).filter(Boolean),
		})
	}
	return plan
}

export async function checkoutState(checkout, expectedBranch) {
	if (!existsSync(checkout)) {
		return 'missing'
	}
	try {
		const { stdout } = await run('git', ['status', '--porcelain'], { cwd: checkout })
		if (stdout.trim() !== '') {
			return 'dirty'
		}
		const { stdout: branch } = await run('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: checkout })
		if (branch.trim() === 'HEAD') {
			return 'detached'
		}
		if (expectedBranch && branch.trim() !== expectedBranch) {
			return 'wrong-branch'
		}
		return 'clean'
	}
	catch {
		return 'unavailable'
	}
}

export async function checkoutBranch(checkout) {
	try {
		const { stdout } = await run('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: checkout })
		return stdout.trim()
	}
	catch {
		return null
	}
}

export async function writeProjections(plan, { dryRun }) {
	const written = []
	for (const target of plan) {
		if (target.status === 'stale' || target.status === 'out-of-scope') {
			written.push({ checkout: target.checkout, skipped: target.status, written: [] })
			continue
		}
		const state = await checkoutState(target.checkout, target.branch)
		if (state !== 'clean') {
			written.push({ checkout: target.checkout, skipped: state, written: [] })
			continue
		}
		const directory = join(target.checkout, 'docs/rules')
		const files = target.entries.map(entry => ({ name: `${entry.id.split('/')[1]}.md`, text: projectionPage(entry) }))
		if (!dryRun) {
			await mkdir(directory, { recursive: true })
			for (const file of files) {
				const temporary = join(directory, `.${file.name}.tmp`)
				await writeFile(temporary, file.text, 'utf8')
				await rename(temporary, join(directory, file.name))
			}
		}
		written.push({ checkout: target.checkout, skipped: null, written: files.map(file => file.name) })
	}
	return written
}
