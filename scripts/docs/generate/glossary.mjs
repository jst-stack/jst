import { readJson } from '../lib/errors.mjs'

export async function readGlossary(root) {
	return readJson(`${root}/docs/glossary.terms.json`, 'glossary terms', `${root}/docs/glossary.terms.json`)
}

export async function generateGlossaryIndex(root) {
	const glossary = await readGlossary(root)
	const out = []
	for (const term of [...glossary.terms].sort((left, right) => left.term.localeCompare(right.term))) {
		out.push(`### ${term.term}`)
		out.push('')
		out.push(term.definition)
		out.push('')
	}
	return out.join(String.fromCharCode(10)).trimEnd()
}
