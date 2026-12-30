import type { CheckResult } from './docs.types'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createTree } from '../docs/__fixtures__/tree.mjs'
import { checkSkill, MAX_BYTES, MAX_LINES } from '../docs/check/skill.mjs'
import { readSkill, REQUIRED_SECTIONS } from '../docs/sources/skill.mjs'

const NL = String.fromCharCode(10)
const repositoryRoot = join(import.meta.dirname, '..', '..')

function skillText(sections: readonly string[], extraLines: number) {
	const lines = ['---', 'title: Frontend architecture', '---', '', '# Frontend architecture', '']
	for (const section of sections) {
		lines.push(`## ${section}`, '', 'Guidance for the section.', '')
	}
	for (let index = 0; index < extraLines; index += 1) {
		lines.push('A normative statement about the project.')
	}
	return lines.join(NL)
}

interface FixtureOptions {
	manifestRules?: unknown[]
	sections?: readonly string[]
	skill: string
}

async function fixture({ manifestRules = [], sections = REQUIRED_SECTIONS, skill }: FixtureOptions) {
	const tree = await createTree({
		'docs/reference/skill-contract.json': JSON.stringify({ maxBytes: MAX_BYTES, maxLines: MAX_LINES, recipes: [], schemaVersion: 1, sections, source: 'skills/frontend-architecture/SKILL.md' }),
		'docs/reference/skill-rules.manifest.json': JSON.stringify({ rules: manifestRules, schemaVersion: 1, source: 'skills/frontend-architecture/SKILL.md' }),
		'docs/reference/skill.md': 'placeholder',
		'skills/frontend-architecture/SKILL.md': skill,
	})
	return tree
}

describe('docs skill budget check', () => {
	it('keeps the committed skill inside the line and byte ceiling', async () => {
		const skill = await readSkill(repositoryRoot)
		expect(skill.lines).toBeLessThanOrEqual(MAX_LINES)
		expect(skill.bytes).toBeLessThanOrEqual(MAX_BYTES)
		const result = await checkSkill(repositoryRoot) as CheckResult
		expect(result.findings).toEqual([])
	})

	it('reports a skill that exceeds the line ceiling', async () => {
		const tree = await fixture({ skill: skillText(REQUIRED_SECTIONS, 200) })
		try {
			const result = await checkSkill(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'SKILL.md lines')
			expect(match?.expected).toBe(`at most ${MAX_LINES} lines`)
		}
		finally {
			await tree.dispose()
		}
	})

	it('reports a skill that exceeds the byte ceiling inside the line ceiling', async () => {
		const long = 'A'.repeat(2000)
		const text = skillText(REQUIRED_SECTIONS, 0).replaceAll('Guidance for the section.', long)
		const tree = await fixture({ skill: text })
		try {
			const skill = await readSkill(tree.root)
			expect(skill.lines).toBeLessThanOrEqual(MAX_LINES)
			expect(skill.bytes).toBeGreaterThan(MAX_BYTES)
			const result = await checkSkill(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'SKILL.md bytes')
			expect(match?.expected).toBe(`at most ${MAX_BYTES} bytes`)
		}
		finally {
			await tree.dispose()
		}
	})

	it('reports a missing required section and an undeclared section', async () => {
		const sections = REQUIRED_SECTIONS.filter(section => section !== 'Styling')
		const tree = await fixture({ sections, skill: skillText([...sections, 'Invented section'], 0) })
		try {
			const result = await checkSkill(tree.root) as CheckResult
			expect(result.findings.some(finding => finding.subject === 'Styling' && finding.actual === 'the required section is missing')).toBe(true)
			expect(result.findings.some(finding => finding.subject === 'Invented section' && finding.actual === 'the skill declares a section the contract does not list')).toBe(true)
		}
		finally {
			await tree.dispose()
		}
	})

	it('reports a normative statement the skill no longer carries', async () => {
		const tree = await fixture({
			manifestRules: [{ id: 'model-pure', pages: ['reference/skill.md'], statement: 'Keep the model layer free of framework imports.' }],
			skill: skillText(REQUIRED_SECTIONS, 0),
		})
		try {
			const result = await checkSkill(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'model-pure')
			expect(match?.actual).toBe('the normative statement is missing from the skill')
		}
		finally {
			await tree.dispose()
		}
	})

	it('reports a manifest page that does not exist', async () => {
		const statement = 'Guidance for the section.'
		const tree = await fixture({
			manifestRules: [{ id: 'model-pure', pages: ['concepts/ghost.md'], statement }],
			skill: skillText(REQUIRED_SECTIONS, 0),
		})
		try {
			const result = await checkSkill(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'model-pure' && finding.actual === 'the manifest points at a page that does not exist')
			expect(match?.repair).toContain('skill-rules.manifest.json')
		}
		finally {
			await tree.dispose()
		}
	})

	it('keeps the committed skill contract in step with the skill', async () => {
		const contract = JSON.parse(await readFile(join(repositoryRoot, 'docs/reference/skill-contract.json'), 'utf8')) as { maxBytes: number, maxLines: number, sections: string[] }
		const skill = await readSkill(repositoryRoot)
		expect(contract.maxLines).toBe(MAX_LINES)
		expect(contract.maxBytes).toBe(MAX_BYTES)
		expect(contract.sections).toEqual([...REQUIRED_SECTIONS])
		expect(skill.sections).toEqual([...REQUIRED_SECTIONS])
	})
})
