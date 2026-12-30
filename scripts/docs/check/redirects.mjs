import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { ReadFailure, readJson } from '../lib/errors.mjs'
import { loadPages } from '../lib/pages.mjs'
import { finding, fromReadFailure } from '../report.mjs'

const META = /<meta\s+http-equiv="refresh"\s+content="0;\s*url=([^"]+)"/u

export async function checkRedirects(root) {
	let pages
	let map
	try {
		pages = await loadPages(root)
		map = await readJson(join(root, 'docs/_redirects.json'), 'redirect map', join(root, 'docs/_redirects.json'))
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('redirects', error)], counts: { redirects: 0 } }
		}
		throw error
	}
	const findings = []
	const records = Array.isArray(map.redirects) ? map.redirects : []
	const byPath = new Map(pages.map(page => [page.path, page]))
	const seen = new Set()
	for (const record of records) {
		if (seen.has(record.from)) {
			findings.push(finding({
				actual: 'more than one redirect record for the source path',
				check: 'redirects',
				expected: 'one record per moved page',
				repair: 'remove the duplicate record from docs/_redirects.json',
				source: 'docs/_redirects.json',
				subject: record.from,
			}))
		}
		seen.add(record.from)
		const page = byPath.get(record.from)
		if (!page) {
			findings.push(finding({
				actual: 'redirect record without a stub page',
				check: 'redirects',
				expected: 'a redirect stub at the old path',
				repair: 'add the stub page or remove the record',
				source: 'docs/_redirects.json',
				subject: record.from,
			}))
			continue
		}
		if (page.audience !== 'redirect') {
			findings.push(finding({
				actual: 'the page at the old path is not a redirect stub',
				check: 'redirects',
				expected: 'front matter audience: redirect',
				repair: 'replace the page with a redirect stub',
				source: `docs/${record.from}`,
				subject: record.from,
			}))
			continue
		}
		const meta = META.exec(page.body)
		const metaTarget = meta ? meta[1].replace(/^\.\//u, '') : null
		if (!meta) {
			findings.push(finding({
				actual: 'the stub carries no meta refresh',
				check: 'redirects',
				expected: 'a meta refresh plus a visible link',
				repair: 'add the meta refresh to the stub',
				source: `docs/${record.from}`,
				subject: record.from,
			}))
		}
		else {
			const resolved = resolveFrom(record.from, metaTarget)
			if (resolved !== record.to) {
				findings.push(finding({
					actual: `the stub target ${resolved} differs from the record target ${record.to}`,
					check: 'redirects',
					expected: 'the stub target equals the record target',
					repair: 'align the stub meta refresh with docs/_redirects.json',
					source: 'docs/_redirects.json',
					subject: record.from,
				}))
			}
		}
		if (!existsSync(join(root, 'docs', record.to))) {
			findings.push(finding({
				actual: 'the redirect target does not exist',
				check: 'redirects',
				expected: 'a redirect target that exists in the documentation root',
				repair: 'point the record at an existing page',
				source: 'docs/_redirects.json',
				subject: record.from,
			}))
		}
		const remove = parseRelease(record.removeAfter)
		const template = parseRelease(await readTemplateVersion(root))
		if (remove !== null && template !== null && template >= remove) {
			findings.push(finding({
				actual: 'the redirect is past its removeAfter release',
				check: 'redirects',
				expected: 'a redirect removed once its retention release ships',
				repair: 'delete the stub and the record',
				source: 'docs/_redirects.json',
				subject: record.from,
			}))
		}
	}
	for (const page of pages) {
		if (page.audience !== 'redirect') {
			continue
		}
		if (!seen.has(page.path)) {
			findings.push(finding({
				actual: 'redirect stub without a record in docs/_redirects.json',
				check: 'redirects',
				expected: 'one record per redirect stub',
				repair: 'add the record to docs/_redirects.json',
				source: `docs/${page.path}`,
				subject: page.path,
			}))
		}
	}
	return { counts: { redirects: records.length }, findings }
}

function resolveFrom(from, target) {
	if (!target) {
		return null
	}
	const directory = from.split('/').slice(0, -1).join('/')
	const parts = (directory === '' ? [] : directory.split('/')).concat(target.split('/'))
	const out = []
	for (const part of parts) {
		if (part === '.' || part === '') {
			continue
		}
		if (part === '..') {
			out.pop()
		}
		else {
			out.push(part)
		}
	}
	const path = out.join('/')
	return path.endsWith('/') || path.endsWith('.md') ? path : `${path}/index.md`
}

function parseRelease(value) {
	if (typeof value !== 'string') {
		return null
	}
	const match = /(\d+)\.(\d+)\.(\d+)/u.exec(value)
	if (!match) {
		return null
	}
	return Number(match[1]) * 10000 + Number(match[2]) * 100 + Number(match[3])
}

async function readTemplateVersion(root) {
	try {
		const manifest = await readJson(join(root, 'jst.compatibility.json'), 'compatibility manifest', join(root, 'jst.compatibility.json'))
		return manifest.template?.version ?? null
	}
	catch {
		return null
	}
}
