import { describe, expect, it } from 'vitest'
import { region } from '../docs/__fixtures__/tree.mjs'
import { parseRegions, REGION_NAMES, replaceRegion, unknownRegions } from '../docs/lib/regions.mjs'

const NL = String.fromCharCode(10)
const open = (name: string) => `<!-- docs:generated:${name} -->`
const close = (name: string) => `<!-- /docs:generated:${name} -->`

describe('docs regions', () => {
	it('reports an unpaired open marker', () => {
		const parsed = parseRegions([open('start-here'), 'content'].join(NL))
		expect(parsed.regions).toEqual([])
		expect(parsed.errors.map(error => error.kind)).toEqual(['unpaired-open'])
	})

	it('reports an unpaired close marker', () => {
		const parsed = parseRegions([close('start-here')].join(NL))
		expect(parsed.errors.map(error => error.kind)).toEqual(['unpaired-close'])
	})

	it('reports a duplicate name', () => {
		const parsed = parseRegions([region('start-here', 'a'), '', region('start-here', 'b')].join(NL))
		expect(parsed.errors.map(error => error.kind)).toEqual(['duplicate'])
		expect(parsed.errors[0].name).toBe('start-here')
	})

	it('reports nested and mismatched markers', () => {
		const nested = parseRegions([open('start-here'), open('agent-tools'), close('agent-tools'), close('start-here')].join(NL))
		expect(nested.errors.map(error => error.kind)).toEqual(['nested', 'mismatched'])
		const mismatched = parseRegions([open('start-here'), close('agent-tools')].join(NL))
		expect(mismatched.errors.map(error => error.kind)).toEqual(['mismatched', 'unpaired-open'])
	})

	it('reports a region name the contract does not declare', () => {
		const parsed = parseRegions(region('unknown-region', 'content'))
		expect((unknownRegions(parsed.regions, REGION_NAMES) as { name: string }[]).map(item => item.name)).toEqual(['unknown-region'])
	})

	it('replaces a region and preserves content outside markers verbatim', () => {
		const text = ['Before.', '', region('start-here', 'stale'), '', 'After.'].join(NL)
		const replaced = replaceRegion(text, 'start-here', 'fresh')
		expect(replaced).toBe(['Before.', '', region('start-here', 'fresh'), '', 'After.'].join(NL))
		expect(replaceRegion(text, 'agent-tools', 'fresh')).toBeNull()
	})

	it('separates the region body from the markers with blank lines', () => {
		const text = ['Before.', '', region('start-here', 'stale'), '', 'After.'].join(NL)
		const replaced = replaceRegion(text, 'start-here', '| a | b |\n| --- | --- |\n| 1 | 2 |') as string
		expect(replaced).toBe([
			'Before.',
			'',
			open('start-here'),
			'',
			'| a | b |',
			'| --- | --- |',
			'| 1 | 2 |',
			'',
			close('start-here'),
			'',
			'After.',
		].join(NL))
	})

	it('writes an empty region without a blank body line', () => {
		const text = ['Before.', '', region('start-here', 'stale'), '', 'After.'].join(NL)
		const replaced = replaceRegion(text, 'start-here', '') as string
		expect(replaced).toBe(['Before.', '', open('start-here'), close('start-here'), '', 'After.'].join(NL))
	})
})
