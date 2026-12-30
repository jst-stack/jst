import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { readGlossary } from '../generate/glossary.mjs'
import { ReadFailure } from '../lib/errors.mjs'
import { listFiles } from '../lib/files.mjs'
import { anchorFor } from '../lib/markdown.mjs'
import { loadPage } from '../lib/pages.mjs'
import { finding, fromReadFailure } from '../report.mjs'

const DEFINITION_MINIMUM = 20

export async function checkGlossary(root) {
	let glossary
	let files
	try {
		glossary = await readGlossary(root)
		files = await listFiles(join(root, 'docs'), '.md')
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('glossary', error)], counts: { glossaryTerms: 0 } }
		}
		throw error
	}
	const findings = []
	const terms = glossary.terms ?? []
	const byTerm = new Map()
	for (const term of terms) {
		if (byTerm.has(term.term)) {
			findings.push(finding({
				actual: 'the term is defined more than once',
				check: 'glossary',
				expected: 'one definition per term',
				repair: 'remove the duplicate from docs/glossary.terms.json',
				source: 'docs/glossary.terms.json',
				subject: term.term,
			}))
			continue
		}
		byTerm.set(term.term, term)
		if (typeof term.definition !== 'string' || term.definition.trim().length < DEFINITION_MINIMUM) {
			findings.push(finding({
				actual: `the definition is shorter than ${DEFINITION_MINIMUM} characters`,
				check: 'glossary',
				expected: 'a definition that states what the term means in JST',
				repair: 'expand the definition in docs/glossary.terms.json',
				source: 'docs/glossary.terms.json',
				subject: term.term,
			}))
		}
		for (const other of term.seeAlso ?? []) {
			if (!byTerm.has(other)) {
				findings.push(finding({
					actual: 'seeAlso names a term the glossary does not define',
					check: 'glossary',
					expected: 'every seeAlso target defined',
					repair: 'define the term or drop the reference',
					source: 'docs/glossary.terms.json',
					subject: term.term,
				}))
			}
		}
	}
	const sources = []
	for (const path of files) {
		if (path.endsWith('glossary.md')) {
			continue
		}
		sources.push({ path: path.replace(`${root}/docs/`, ''), text: await readFile(path, 'utf8') })
	}
	for (const term of byTerm.keys()) {
		const anchor = `glossary.md#${anchorFor(term)}`
		const linked = sources.some(source => source.text.includes(anchor))
		if (!linked) {
			findings.push(finding({
				actual: 'no page outside the glossary links the term',
				check: 'glossary',
				expected: 'every glossary term reachable from a page that links its definition',
				repair: `link the term from the page that uses it: docs/${anchor}`,
				source: 'docs/glossary.terms.json',
				subject: term,
			}))
		}
	}
	const page = await loadPage(root, 'glossary.md')
	if (page === null) {
		findings.push(finding({
			actual: 'the glossary page does not exist',
			check: 'glossary',
			expected: 'a glossary page rendering the glossary-index region',
			repair: 'create docs/glossary.md',
			source: 'docs/glossary.md',
			subject: 'glossary.md',
		}))
		return { counts: { glossaryTerms: terms.length }, findings }
	}
	for (const term of terms) {
		if (!page.body.includes(term.term)) {
			findings.push(finding({
				actual: 'the glossary page does not render the term',
				check: 'glossary',
				expected: 'every term rendered on docs/glossary.md',
				repair: 'run npm run docs:generate to refresh the glossary-index region',
				source: 'docs/glossary.md',
				subject: term.term,
			}))
		}
	}
	return { counts: { glossaryTerms: terms.length }, findings }
}
