import { existsSync } from 'node:fs'
import { dirname, join, normalize, relative, sep } from 'node:path'
import { ReadFailure } from '../lib/errors.mjs'
import { loadPages } from '../lib/pages.mjs'
import { finding, fromReadFailure } from '../report.mjs'

const EXTERNAL_DOC = /^https:\/\/github\.com\/jst-stack\/[^/]+\/(?:blob|tree)\/[^/]+\/docs\//u

export function resolveTarget(pagePath, target) {
	const [pathPart] = target.split('#')
	if (pathPart === '') {
		return pagePath
	}
	const base = dirname(join('docs', pagePath))
	const resolved = normalize(join(base, pathPart))
	return relative('docs', resolved).split(sep).join('/')
}

export async function checkLinks(root) {
	let pages
	try {
		pages = await loadPages(root)
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('links', error)], counts: { links: 0 } }
		}
		throw error
	}
	const byPath = new Map(pages.map(page => [page.path, page]))
	const anchorCache = new Map()
	const anchorsFor = (path) => {
		if (!anchorCache.has(path)) {
			anchorCache.set(path, new Set((byPath.get(path)?.headings ?? []).map(heading => heading.anchor)))
		}
		return anchorCache.get(path)
	}
	const findings = []
	let count = 0
	for (const page of pages) {
		for (const link of page.links) {
			if (link.image) {
				continue
			}
			count += 1
			const { target } = link
			if (/^[a-z][a-z0-9+.-]*:/iu.test(target) || target.startsWith('//')) {
				if (EXTERNAL_DOC.test(target)) {
					findings.push(finding({
						actual: 'absolute repository URL to documentation content',
						check: 'links',
						expected: 'a relative link so moved pages keep working through redirects',
						repair: 'replace the absolute URL with a relative path',
						source: `docs/${page.path}`,
						subject: `${page.path} -> ${target}`,
					}))
				}
				continue
			}
			if (target.startsWith('#')) {
				const anchor = target.slice(1)
				if (!anchorsFor(page.path).has(anchor)) {
					findings.push(finding({
						actual: 'the anchor does not exist on the page',
						check: 'links',
						expected: 'an anchor matching a generated heading anchor',
						repair: 'link to an existing heading anchor or add the heading',
						source: `docs/${page.path}`,
						subject: `${page.path} -> ${target}`,
					}))
				}
				continue
			}
			const resolved = resolveTarget(page.path, target)
			const [pathPart, anchor] = target.split('#')
			const filePath = pathPart === '' ? page.path : resolved
			const finalPath = existsSync(join(root, 'docs', filePath)) ? filePath : (filePath.endsWith('/') ? `${filePath}index.md` : `${filePath}/index.md`)
			if (!existsSync(join(root, 'docs', finalPath))) {
				findings.push(finding({
					actual: 'the relative link target does not exist',
					check: 'links',
					expected: 'every relative link resolves inside the documentation root',
					repair: 'correct the path or add the redirect stub the link needs',
					source: `docs/${page.path}`,
					subject: `${page.path} -> ${target}`,
				}))
				continue
			}
			if (anchor && finalPath.endsWith('.md') && !anchorsFor(finalPath).has(anchor)) {
				findings.push(finding({
					actual: 'the link anchor does not exist on the target page',
					check: 'links',
					expected: 'an anchor matching a generated heading anchor',
					repair: 'link to an existing heading anchor on the target page',
					source: `docs/${page.path}`,
					subject: `${page.path} -> ${target}`,
				}))
			}
		}
	}
	const index = byPath.get('index.md')
	const reachable = new Set()
	if (index) {
		const queue = [index.path]
		while (queue.length > 0) {
			const current = queue.shift()
			if (reachable.has(current)) {
				continue
			}
			reachable.add(current)
			const page = byPath.get(current)
			if (!page) {
				continue
			}
			for (const link of page.links) {
				if (link.image) {
					continue
				}
				if (/^[a-z][a-z0-9+.-]*:/iu.test(link.target) || link.target.startsWith('#')) {
					continue
				}
				const [pathPart] = link.target.split('#')
				const candidate = pathPart === '' ? current : resolveTarget(current, link.target)
				const resolved = byPath.has(candidate) ? candidate : (byPath.has(`${candidate}/index.md`) ? `${candidate}/index.md` : null)
				if (resolved) {
					queue.push(resolved)
				}
			}
		}
	}
	for (const page of pages) {
		if (page.audience === 'redirect' || page.path === 'index.md') {
			continue
		}
		if (!reachable.has(page.path)) {
			findings.push(finding({
				actual: 'the page is not reachable from docs/index.md through relative links',
				check: 'links',
				expected: 'every canonical page reachable from the documentation index',
				repair: 'link the page from docs/index.md or from a page the index reaches',
				source: `docs/${page.path}`,
				subject: page.path,
			}))
		}
	}
	return { counts: { links: count, pages: pages.length }, findings }
}
