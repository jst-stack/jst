import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { generateCompatibilityTable } from './docs/generate/compatibility.mjs'
import { replaceRegion } from './docs/lib/regions.mjs'

export async function prepareCompatibilityRelease(root, input) {
	validateInput(input)
	const compatibilityPath = resolve(root, 'jst.compatibility.json')
	const packagePath = resolve(root, 'package.json')
	const templatePath = resolve(root, 'jst.template.json')
	const compatibility = JSON.parse(await readFile(compatibilityPath, 'utf8'))
	const manifest = JSON.parse(await readFile(packagePath, 'utf8'))
	const template = JSON.parse(await readFile(templatePath, 'utf8'))

	compatibility.template = { releaseTag: `v${input.templateVersion}`, version: input.templateVersion }
	compatibility.packages['@jst-stack/eslint-plugin'] = compatibleMinorRange(input.pluginVersion)
	manifest.devDependencies['@jst-stack/eslint-plugin'] = `^${input.pluginVersion}`
	template.templateVersion = input.templateVersion

	await writeJson(compatibilityPath, compatibility)
	await writeJson(packagePath, manifest)
	await writeJson(templatePath, template)
	await updateCompatibilityGuide(root)
	await updateChangelog(root, input.templateVersion, input.summary)
}

function validateInput(input) {
	for (const [name, value] of Object.entries(input)) {
		if (!value?.trim()) {
			throw new TypeError(`${name} is required.`)
		}
	}
	for (const [name, value] of [['templateVersion', input.templateVersion], ['pluginVersion', input.pluginVersion]]) {
		if (!/^\d+\.\d+\.\d+$/u.test(value)) {
			throw new TypeError(`${name} must use x.y.z.`)
		}
	}
}

function compatibleMinorRange(version) {
	const [major, minor] = version.split('.').map(Number)
	return `>=${version} <${major}.${minor + 1}.0`
}

async function updateCompatibilityGuide(root) {
	const path = resolve(root, 'docs/reference/compatibility.md')
	const content = await readFile(path, 'utf8')
	const rendered = replaceRegion(content, 'compatibility-table', await generateCompatibilityTable(root))
	if (rendered === null) {
		throw new Error('docs/reference/compatibility.md carries no compatibility-table region')
	}
	await writeFile(path, rendered)
}

async function updateChangelog(root, version, summary) {
	const path = resolve(root, 'CHANGELOG.md')
	const content = await readFile(path, 'utf8')
	const entry = `## ${version}\n\n- ${summary.replace(/\.$/u, '')}.\n\n`
	await writeFile(path, content.replace(/(Notable changes[^\n]*\n\n)/u, `$1${entry}`))
}

function writeJson(path, value) {
	return writeFile(path, `${JSON.stringify(value, null, '\t')}\n`)
}

function parseArguments(args) {
	const values = {}
	for (let index = 0; index < args.length; index += 2) {
		values[args[index]?.replace(/^--/u, '')] = args[index + 1]
	}
	return { pluginVersion: values['plugin-version'], summary: values.summary, templateVersion: values['template-version'] }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	await prepareCompatibilityRelease(process.cwd(), parseArguments(process.argv.slice(2)))
}
