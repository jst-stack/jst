import { join } from 'node:path'
import { ReadFailure, readJson } from '../lib/errors.mjs'
import { loadPages } from '../lib/pages.mjs'
import { finding, fromReadFailure } from '../report.mjs'
import { resolveTarget } from './links.mjs'

function withoutComments(body) {
	let text = ''
	let rest = body
	for (;;) {
		const start = rest.indexOf('<!--')
		if (start === -1) {
			return text + rest
		}
		text += rest.slice(0, start)
		const end = rest.indexOf('-->', start + 4)
		if (end === -1) {
			return text
		}
		rest = rest.slice(end + 3)
	}
}

const QUESTION_FILE = 'docs/reference/usability-questions.json'

function distances(pages) {
	const byPath = new Map(pages.map(page => [page.path, page]))
	const distance = new Map()
	const index = byPath.get('index.md')
	if (!index) {
		return distance
	}
	const queue = [[index.path, 0]]
	while (queue.length > 0) {
		const [current, depth] = queue.shift()
		if (distance.has(current)) {
			continue
		}
		distance.set(current, depth)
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
			if (resolved && !distance.has(resolved)) {
				queue.push([resolved, depth + 1])
			}
		}
	}
	return distance
}

export async function checkUsability(root) {
	let questions
	let pages
	try {
		questions = await readJson(join(root, QUESTION_FILE), 'usability questions', join(root, QUESTION_FILE))
		pages = await loadPages(root)
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('usability', error)], counts: { usabilityQuestions: 0 } }
		}
		throw error
	}
	const findings = []
	const byPath = new Map(pages.map(page => [page.path, page]))
	const distance = distances(pages)
	const entries = questions.questions ?? []
	for (const entry of entries) {
		const subject = entry.id ?? entry.question ?? 'question'
		if (typeof entry.question !== 'string' || entry.question.trim() === '') {
			findings.push(finding({
				actual: 'the sample question is empty',
				check: 'usability',
				expected: 'a non-empty question',
				repair: `complete the question in ${QUESTION_FILE}`,
				source: QUESTION_FILE,
				subject,
			}))
			continue
		}
		if (typeof entry.id !== 'string' || entry.id.trim() === '') {
			findings.push(finding({
				actual: 'the sample question has no id',
				check: 'usability',
				expected: 'an id per sample question',
				repair: `add the id field in ${QUESTION_FILE}`,
				source: QUESTION_FILE,
				subject,
			}))
		}
		const expectedPage = entry.expectedPage
		if (typeof expectedPage !== 'string' || expectedPage.trim() === '') {
			findings.push(finding({
				actual: 'the question names no expected landing page',
				check: 'usability',
				expected: 'an expectedPage per sample question',
				repair: `add the expectedPage field in ${QUESTION_FILE}`,
				source: QUESTION_FILE,
				subject,
			}))
			continue
		}
		const page = byPath.get(expectedPage)
		if (!page) {
			findings.push(finding({
				actual: 'the expected landing page does not exist',
				check: 'usability',
				expected: `an existing landing page for ${expectedPage}`,
				repair: `create docs/${expectedPage} or point the question at an existing page`,
				source: QUESTION_FILE,
				subject,
			}))
			continue
		}
		const showsContent = withoutComments(page.body).trim().length > 200
		if (!showsContent) {
			findings.push(finding({
				actual: 'the landing page carries no substantive prose',
				check: 'usability',
				expected: 'a page with a substantive answer',
				repair: `add the answer to docs/${expectedPage}`,
				source: `docs/${expectedPage}`,
				subject,
			}))
			continue
		}
		const budget = Number.isInteger(entry.maxLinks) ? entry.maxLinks : 2
		const steps = distance.get(expectedPage)
		if (steps === undefined) {
			findings.push(finding({
				actual: 'the landing page is not reachable from docs/index.md through relative links',
				check: 'usability',
				expected: `a path from docs/index.md within ${budget} links`,
				repair: `link docs/${expectedPage} from docs/index.md or from a page the index reaches`,
				source: QUESTION_FILE,
				subject,
			}))
			continue
		}
		if (steps > budget) {
			findings.push(finding({
				actual: `the landing page is ${steps} links from docs/index.md`,
				check: 'usability',
				expected: `a path from docs/index.md within ${budget} links`,
				repair: `link docs/${expectedPage} closer to docs/index.md`,
				source: QUESTION_FILE,
				subject,
			}))
		}
	}
	return { counts: { usabilityQuestions: entries.length }, findings }
}
