import { readdir, readFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import process from 'node:process'

const SOURCE = /\.(?:ts|tsx)$/u
const MARKER = 'jst-standalone'

async function standaloneEntries(directory) {
	const entries = await readdir(directory, { withFileTypes: true }).catch(() => [])
	const found = []
	for (const entry of entries) {
		const path = join(directory, entry.name)
		if (entry.isDirectory()) {
			found.push(...await standaloneEntries(path))
			continue
		}
		if (!SOURCE.test(entry.name)) {
			continue
		}
		if ((await readFile(path, 'utf8')).includes(MARKER)) {
			found.push(relative(process.cwd(), path).split(sep).join('/'))
		}
	}
	return found
}

const manifest = JSON.parse(await readFile(new URL('./package.json', import.meta.url), 'utf8'))

export default async () => {
	const standalone = await standaloneEntries('src')
	return { ...manifest.knip, entry: [...new Set([...(manifest.knip?.entry ?? []), ...standalone])] }
}
