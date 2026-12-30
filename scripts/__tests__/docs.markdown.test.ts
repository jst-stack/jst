import { describe, expect, it } from 'vitest'
import { anchorFor, extractHeadings, extractLinks, parseFrontMatter, parsePage } from '../docs/lib/markdown.mjs'

const NL = String.fromCharCode(10)
const FENCE = String.fromCharCode(96, 96, 96)

describe('docs markdown parser', () => {
	it('reads front matter keys and leaves the body intact', () => {
		const text = ['---', 'title: JST documentation', 'audience: reference', '---', '', '# JST documentation', '', 'Body.'].join(NL)
		const front = parseFrontMatter(text) as { body: string, data: Record<string, unknown> }
		expect(front.data).toEqual({ audience: 'reference', title: 'JST documentation' })
		expect(front.body.startsWith(`${NL}# JST documentation`)).toBe(true)
		expect(parseFrontMatter('# No front matter').data).toEqual({})
	})

	it('finds a single level-one heading and keeps levels in order', () => {
		const text = ['---', 'title: Page', 'audience: guide', '---', '', '# Page', '', '## First', '', '### Detail', '', '## Second'].join(NL)
		const parsed = parsePage(text)
		expect(parsed.title).toBe('Page')
		expect(parsed.h1Count).toBe(1)
		expect(parsed.h1Text).toBe('Page')
		expect(parsed.headings.map(heading => heading.level)).toEqual([1, 2, 3, 2])
	})

	it('ignores headings and links inside fenced blocks', () => {
		const text = ['# Page', '', `${FENCE}md`, '# Not a heading', '[not a link](nowhere.md)', FENCE].join(NL)
		const headings = extractHeadings(text)
		expect(headings.map(heading => heading.text)).toEqual(['Page'])
		expect(extractLinks(text)).toEqual([])
	})

	it('generates anchors by lowercasing, hyphenating spaces and dropping punctuation', () => {
		expect(anchorFor('The pinned versions')).toBe('the-pinned-versions')
		expect(anchorFor('What a pin means')).toBe('what-a-pin-means')
		expect(anchorFor('Repair: run lint')).toBe('repair-run-lint')
	})

	it('extracts links and images with their targets', () => {
		const links = extractLinks('See [the guide](../guides/testing.md) and ![banner](../assets/banner.svg).')
		expect(links.map((link: { image: boolean, target: string }) => [link.image, link.target])).toEqual([
			[false, '../guides/testing.md'],
			[true, '../assets/banner.svg'],
		])
	})
})
