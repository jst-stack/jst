import { join } from 'node:path'
import { ReadFailure, readJson } from '../lib/errors.mjs'
import { finding, fromReadFailure } from '../report.mjs'
import { readSkill, REQUIRED_SECTIONS } from '../sources/skill.mjs'

export const MAX_LINES = 174
export const MAX_BYTES = 16384

export async function checkSkill(root) {
	let skill
	let contract
	let manifest
	try {
		skill = await readSkill(root)
		contract = await readJson(join(root, 'docs/reference/skill-contract.json'), 'skill contract', join(root, 'docs/reference/skill-contract.json'))
		manifest = await readJson(join(root, 'docs/reference/skill-rules.manifest.json'), 'skill rules manifest', join(root, 'docs/reference/skill-rules.manifest.json'))
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('skill', error)], counts: { skillLines: 0, skillSections: 0 } }
		}
		throw error
	}
	const findings = []
	if (skill.lines > MAX_LINES) {
		findings.push(finding({
			actual: `${skill.lines} lines`,
			check: 'skill',
			expected: `at most ${MAX_LINES} lines`,
			repair: 'move prose that agents do not need into the docs tree',
			source: skill.source,
			subject: 'SKILL.md lines',
		}))
	}
	if (skill.bytes > MAX_BYTES) {
		findings.push(finding({
			actual: `${skill.bytes} bytes`,
			check: 'skill',
			expected: `at most ${MAX_BYTES} bytes`,
			repair: 'move prose that agents do not need into the docs tree',
			source: skill.source,
			subject: 'SKILL.md bytes',
		}))
	}
	for (const section of REQUIRED_SECTIONS) {
		if (!skill.sections.includes(section)) {
			findings.push(finding({
				actual: 'the required section is missing',
				check: 'skill',
				expected: 'the heading contract sections declared in docs/reference/skill-contract.json',
				repair: 'restore the section heading',
				source: skill.source,
				subject: section,
			}))
		}
	}
	for (const section of skill.sections) {
		if (!REQUIRED_SECTIONS.includes(section)) {
			findings.push(finding({
				actual: 'the skill declares a section the contract does not list',
				check: 'skill',
				expected: 'only contract sections at level two',
				repair: 'remove the heading or record it in docs/reference/skill-contract.json and the integration server',
				source: skill.source,
				subject: section,
			}))
		}
	}
	const contractSections = contract.sections ?? []
	for (const section of REQUIRED_SECTIONS) {
		if (!contractSections.includes(section)) {
			findings.push(finding({
				actual: 'the machine contract omits the section',
				check: 'skill',
				expected: 'every required section listed in docs/reference/skill-contract.json',
				repair: 'add the section to the skill contract',
				source: 'docs/reference/skill-contract.json',
				subject: section,
			}))
		}
	}
	for (const recipe of skill.recipes) {
		if (!(contract.recipes ?? []).includes(recipe)) {
			findings.push(finding({
				actual: 'the skill declares a recipe the contract omits',
				check: 'skill',
				expected: 'every recipe listed in docs/reference/skill-contract.json',
				repair: 'add the recipe to the skill contract so jst_get_recipe keeps resolving',
				source: 'docs/reference/skill-contract.json',
				subject: recipe,
			}))
		}
	}
	for (const rule of manifest.rules ?? []) {
		const occurrence = skill.text.split('\n').filter(line => line.includes(rule.statement))
		if (occurrence.length === 0) {
			findings.push(finding({
				actual: 'the normative statement is missing from the skill',
				check: 'skill',
				expected: 'every tracked normative statement present with a doc link',
				repair: 'restore the statement or update docs/reference/skill-rules.manifest.json',
				source: skill.source,
				subject: rule.id,
			}))
		}
		for (const page of rule.pages ?? []) {
			const path = join(root, 'docs', page)
			const { existsSync } = await import('node:fs')
			if (!existsSync(path)) {
				findings.push(finding({
					actual: 'the manifest points at a page that does not exist',
					check: 'skill',
					expected: 'every manifest page exists in the docs tree',
					repair: 'correct the page path in docs/reference/skill-rules.manifest.json',
					source: 'docs/reference/skill-rules.manifest.json',
					subject: rule.id,
				}))
			}
		}
	}
	const counts = { skillBytes: skill.bytes, skillLines: skill.lines, skillSections: skill.sections.length }
	return { counts, findings }
}
