import { ReadFailure } from '../lib/errors.mjs'
import { readPages } from '../lib/files.mjs'
import { parsePage } from '../lib/markdown.mjs'
import { parseRegions, REGION_NAMES } from '../lib/regions.mjs'
import { finding, fromReadFailure } from '../report.mjs'

const SECTIONS = Object.freeze({
	start: 'start',
	concepts: 'concept',
	decisions: 'decision',
	guides: 'guide',
	reference: 'reference',
	operations: 'operations',
	contributing: 'contributing',
	ai: 'ai',
})

const TOP_LEVEL = Object.freeze(['index.md', 'glossary.md', 'why-jst.md', 'roadmap.md', 'sponsorship.md'])

const TOP_AUDIENCE = Object.freeze({
	'glossary.md': 'reference',
	'index.md': 'reference',
	'roadmap.md': 'contributing',
	'sponsorship.md': 'contributing',
	'why-jst.md': 'start',
})

const DECISION_HEADINGS = Object.freeze(['Context', 'Decision', 'Consequences', 'Alternatives considered'])
const DECISION_GUIDE_HEADINGS = Object.freeze(['Criteria', 'Recommendation', 'Cost', 'Consequence of choosing otherwise', 'Reversal'])

function sectionAudience(path) {
	if (TOP_LEVEL.includes(path)) {
		return TOP_AUDIENCE[path]
	}
	const [first] = path.split('/')
	return SECTIONS[first] ?? null
}

function isTargetPath(path) {
	if (TOP_LEVEL.includes(path)) {
		return true
	}
	if (path.startsWith('updates/')) {
		return true
	}
	const [first] = path.split('/')
	return Object.keys(SECTIONS).includes(first)
}

export function checkStructure(root) {
	return readPages(root).then((pages) => {
		const findings = []
		for (const page of pages) {
			const parsed = parsePage(page.text)
			if (!isTargetPath(page.path) && parsed.audience !== 'redirect') {
				findings.push(finding({
					actual: 'page lives outside the eight target sections and the named top-level pages',
					check: 'structure',
					expected: 'a page under one of start, concepts, decisions, guides, reference, operations, contributing, ai or a named top-level page',
					repair: 'move the page into a target section or add a redirect stub',
					source: `docs/${page.path}`,
					subject: page.path,
				}))
				continue
			}
			if (parsed.audience === 'redirect') {
				continue
			}
			if (!parsed.title) {
				findings.push(finding({
					actual: 'front matter carries no title',
					check: 'structure',
					expected: 'front matter title matching the single # heading',
					repair: 'add title to the front matter',
					source: `docs/${page.path}`,
					subject: page.path,
				}))
			}
			if (!parsed.audience) {
				findings.push(finding({
					actual: 'front matter carries no audience',
					check: 'structure',
					expected: 'front matter audience matching the section',
					repair: 'add audience to the front matter',
					source: `docs/${page.path}`,
					subject: page.path,
				}))
			}
			const expectedAudience = sectionAudience(page.path)
			if (parsed.audience && expectedAudience && parsed.audience !== expectedAudience) {
				findings.push(finding({
					actual: `audience is ${parsed.audience}`,
					check: 'structure',
					expected: `audience ${expectedAudience} for the ${page.path.split('/')[0]} section`,
					repair: `set audience: ${expectedAudience}`,
					source: `docs/${page.path}`,
					subject: page.path,
				}))
			}
			if (parsed.h1Count !== 1) {
				findings.push(finding({
					actual: `${parsed.h1Count} level-one headings`,
					check: 'structure',
					expected: 'exactly one # heading',
					repair: 'keep a single # heading at the top of the page',
					source: `docs/${page.path}`,
					subject: page.path,
				}))
			}
			else if (parsed.title && parsed.h1Text !== parsed.title) {
				findings.push(finding({
					actual: `heading is ${parsed.h1Text}`,
					check: 'structure',
					expected: `heading equal to the front matter title ${parsed.title}`,
					repair: 'make the # heading match the title',
					source: `docs/${page.path}`,
					subject: page.path,
				}))
			}
			let previous = 0
			for (const heading of parsed.headings) {
				if (previous !== 0 && heading.level > previous + 1) {
					findings.push(finding({
						actual: `heading level jumps from ${previous} to ${heading.level} at ${heading.text}`,
						check: 'structure',
						expected: 'heading levels in order with no skipped level',
						repair: 'use the next lower heading level',
						source: `docs/${page.path}`,
						subject: page.path,
					}))
				}
				previous = heading.level
			}
			const regions = parseRegions(parsed.body)
			for (const error of regions.errors) {
				findings.push(finding({
					actual: `generated region marker ${error.kind} at line ${error.line}`,
					check: 'structure',
					expected: 'paired, ordered and unique generated region markers',
					repair: `fix the marker pair in docs/${page.path}`,
					source: `docs/${page.path}`,
					subject: `${page.path}#docs:generated:${error.name}`,
				}))
			}
			for (const region of regions.regions) {
				if (!REGION_NAMES.includes(region.name)) {
					findings.push(finding({
						actual: `unknown region name ${region.name}`,
						check: 'structure',
						expected: 'a region name from the generated-region contract',
						repair: 'rename the marker to a known region name',
						source: `docs/${page.path}`,
						subject: `${page.path}#docs:generated:${region.name}`,
					}))
				}
			}
		}
		for (const page of pages) {
			if (!page.path.startsWith('decisions/') || page.path === 'decisions/index.md') {
				continue
			}
			const parsed = parsePage(page.text)
			if (parsed.audience === 'redirect') {
				continue
			}
			const guide = page.path.startsWith('decisions/choosing-')
			const expected = guide ? DECISION_GUIDE_HEADINGS : DECISION_HEADINGS
			const second = parsed.headings.filter(heading => heading.level === 2).map(heading => heading.text)
			if (second.slice(0, expected.length).join('|') !== expected.join('|')) {
				findings.push(finding({
					actual: `the decision headings are ${second.join(', ') || 'none'}`,
					check: 'structure',
					expected: `the ordered headings ${expected.join(', ')}`,
					repair: guide ? 'use the decision guide headings in order before any further section' : 'use the decision record template headings in order before any further section',
					source: `docs/${page.path}`,
					subject: page.path,
				}))
			}
		}
		return { counts: { pages: pages.length }, findings }
	}).catch((error) => {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('structure', error)], counts: { pages: 0 } }
		}
		throw error
	})
}
