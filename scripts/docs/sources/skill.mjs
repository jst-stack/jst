import { readText } from '../lib/errors.mjs'
import { extractHeadings, parseFrontMatter } from '../lib/markdown.mjs'

export const REQUIRED_SECTIONS = Object.freeze([
	'Efficient agent loop',
	'Model first',
	'SOLID check',
	'Ownership',
	'DI boundary',
	'Pattern choice',
	'Preserve the kernel',
	'Styling',
	'Delivery check',
	'Quality budget',
	'Recipes',
])

export async function readSkill(root) {
	const path = `${root}/skills/frontend-architecture/SKILL.md`
	const text = await readText(path, 'skills/frontend-architecture/SKILL.md', path)
	const front = parseFrontMatter(text)
	const headings = extractHeadings(front.body)
	const top = headings.filter(heading => heading.level === 2).map(heading => heading.text)
	const recipesAt = headings.findIndex(heading => heading.level === 2 && heading.text === 'Recipes')
	const recipes = recipesAt === -1
		? []
		: headings.slice(recipesAt + 1).filter(heading => heading.level === 3).map(heading => heading.text)
	return {
		bytes: new TextEncoder().encode(text).length,
		lines: text.split(/\r?\n/u).length - (text.endsWith('\n') ? 1 : 0),
		path,
		recipes,
		sections: top,
		source: 'skills/frontend-architecture/SKILL.md',
		text,
		title: front.data.title ?? null,
	}
}
