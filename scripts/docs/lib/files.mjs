import { readdir, readFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'

export async function listFiles(directory, extension) {
	const entries = await readdir(directory, { withFileTypes: true })
	const found = []
	for (const entry of entries) {
		const path = join(directory, entry.name)
		if (entry.isDirectory()) {
			found.push(...await listFiles(path, extension))
			continue
		}
		if (extension && !entry.name.endsWith(extension)) {
			continue
		}
		found.push(path)
	}
	return found.sort()
}

export async function readPages(root) {
	const docs = join(root, 'docs')
	const files = await listFiles(docs, '.md')
	const pages = []
	for (const path of files) {
		pages.push({
			path: relative(docs, path).split(sep).join('/'),
			text: await readFile(path, 'utf8'),
		})
	}
	return pages
}

export async function readJsonFile(path, subject) {
	const { readJson } = await import('./errors.mjs')
	return readJson(path, subject, path)
}
