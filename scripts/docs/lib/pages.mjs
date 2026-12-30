import { readPages } from './files.mjs'
import { parsePage } from './markdown.mjs'

export async function loadPages(root) {
	const pages = await readPages(root)
	return pages.map((page) => {
		const parsed = parsePage(page.text)
		return {
			audience: parsed.audience,
			body: parsed.body,
			headings: parsed.headings,
			links: parsed.links,
			path: page.path,
			text: page.text,
			title: parsed.title,
		}
	})
}

export async function loadPage(root, path) {
	const pages = await loadPages(root)
	return pages.find(page => page.path === path) ?? null
}
