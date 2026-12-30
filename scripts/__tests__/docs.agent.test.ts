import type { CheckResult } from './docs.types'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createTree, page } from '../docs/__fixtures__/tree.mjs'
import { AGENT_PAGES, AGENT_TOOLS, checkAgentTools } from '../docs/check/agent-tools.mjs'
import { checkSkill, MAX_BYTES, MAX_LINES } from '../docs/check/skill.mjs'
import { REQUIRED_SECTIONS } from '../docs/sources/skill.mjs'

const NL = String.fromCharCode(10)
const repositoryRoot = join(import.meta.dirname, '..', '..')

function skillText(sections = REQUIRED_SECTIONS) {
	const lines = ['---', 'title: Frontend architecture', '---', '', '# Frontend architecture', '']
	for (const section of sections) {
		lines.push(`## ${section}`, '', 'Short guidance for the section.', '')
	}
	return lines.join(NL)
}

function snapshot(tools: unknown[], sections = REQUIRED_SECTIONS) {
	return { page: 'reference/mcp-tools.md', schemaVersion: 1, sections, source: 'jst-mcp', tools }
}

function tools() {
	return AGENT_TOOLS.map(name => ({ inputs: ['projectRoot'], name, purpose: `Do the thing for ${name}` }))
}

async function agentFixture({ records = tools(), sections = REQUIRED_SECTIONS, skill = skillText(sections) } = {}) {
	const tree = await createTree({
		'docs/ai/index.md': page('AI', 'ai', AGENT_TOOLS.join(', ')),
		'docs/ai/agent-workflow.md': page('Agent workflow', 'ai', AGENT_TOOLS.join(', ')),
		'docs/reference/mcp-tools.md': page('MCP tools', 'reference', AGENT_TOOLS.join(', ')),
		'docs/reference/skill-contract.json': JSON.stringify({ maxBytes: MAX_BYTES, maxLines: MAX_LINES, recipes: [], schemaVersion: 1, sections, source: 'skills/frontend-architecture/SKILL.md' }),
		'docs/reference/skill-rules.manifest.json': JSON.stringify({ schemaVersion: 1, statements: [], source: 'skills/frontend-architecture/SKILL.md' }),
		'docs/reference/mcp-tools.json': JSON.stringify(snapshot(records, sections)),
		'skills/frontend-architecture/SKILL.md': skill,
	})
	return tree
}

describe('docs agent tool snapshot check', () => {
	it('passes on the committed integration', async () => {
		const result = await checkAgentTools(repositoryRoot) as CheckResult
		expect(result.findings).toEqual([])
		expect(result.counts.agentTools).toBe(AGENT_TOOLS.length)
	})

	it('reports a tool the server registers but the snapshot omits', async () => {
		const tree = await agentFixture({ records: tools().filter(tool => tool.name !== 'jst_check') })
		try {
			const result = await checkAgentTools(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'jst_check')
			expect(match?.actual).toContain('registers a tool the snapshot omits')
		}
		finally {
			await tree.dispose()
		}
	})

	it('reports a documented tool the server does not register', async () => {
		const tree = await agentFixture({ records: [...tools(), { inputs: ['projectRoot'], name: 'jst_ghost', purpose: 'Not registered.' }] })
		try {
			const result = await checkAgentTools(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'jst_ghost')
			expect(match?.actual).toContain('documents a tool the server does not register')
		}
		finally {
			await tree.dispose()
		}
	})

	it('reports a tool record without a purpose or inputs', async () => {
		const records = tools()
		records[0] = { inputs: [], name: records[0].name, purpose: '   ' }
		const tree = await agentFixture({ records })
		try {
			const result = await checkAgentTools(tree.root) as CheckResult
			const match = result.findings.filter(finding => finding.subject === records[0].name)
			expect(match.some(finding => finding.actual.includes('no purpose'))).toBe(true)
			expect(match.some(finding => finding.actual.includes('no inputs'))).toBe(true)
		}
		finally {
			await tree.dispose()
		}
	})

	it('reports an agent page that never names a tool', async () => {
		const tree = await createTree({
			'docs/ai/index.md': page('AI', 'ai', 'No tools named here.'),
			'docs/ai/agent-workflow.md': page('Agent workflow', 'ai', AGENT_TOOLS.join(', ')),
			'docs/reference/mcp-tools.md': page('MCP tools', 'reference', AGENT_TOOLS.join(', ')),
			'docs/reference/skill-contract.json': JSON.stringify({ maxBytes: MAX_BYTES, maxLines: MAX_LINES, recipes: [], schemaVersion: 1, sections: REQUIRED_SECTIONS, source: 'skills/frontend-architecture/SKILL.md' }),
			'docs/reference/skill-rules.manifest.json': JSON.stringify({ schemaVersion: 1, statements: [], source: 'skills/frontend-architecture/SKILL.md' }),
			'docs/reference/mcp-tools.json': JSON.stringify(snapshot(tools())),
			'skills/frontend-architecture/SKILL.md': skillText(),
		})
		try {
			const result = await checkAgentTools(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'jst_start_task' && finding.source === 'docs/ai/index.md')
			expect(match?.actual).toContain('never names the tool')
		}
		finally {
			await tree.dispose()
		}
	})

	it('reports a skill section the snapshot omits', async () => {
		const records = tools()
		const sections = REQUIRED_SECTIONS.filter(section => section !== 'Styling')
		const tree = await agentFixture({ records })
		try {
			await writeFile(join(tree.root, 'docs/reference/mcp-tools.json'), JSON.stringify(snapshot(records, sections)))
			const result = await checkAgentTools(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'Styling')
			expect(match?.actual).toContain('section the snapshot omits')
		}
		finally {
			await tree.dispose()
		}
	})

	it('reports a missing agent page', async () => {
		const tree = await createTree({
			'docs/ai/index.md': page('AI', 'ai', AGENT_TOOLS.join(', ')),
			'docs/reference/mcp-tools.md': page('MCP tools', 'reference', AGENT_TOOLS.join(', ')),
			'docs/reference/skill-contract.json': JSON.stringify({ maxBytes: MAX_BYTES, maxLines: MAX_LINES, recipes: [], schemaVersion: 1, sections: REQUIRED_SECTIONS, source: 'skills/frontend-architecture/SKILL.md' }),
			'docs/reference/skill-rules.manifest.json': JSON.stringify({ schemaVersion: 1, statements: [], source: 'skills/frontend-architecture/SKILL.md' }),
			'docs/reference/mcp-tools.json': JSON.stringify(snapshot(tools())),
			'skills/frontend-architecture/SKILL.md': skillText(),
		})
		try {
			const result = await checkAgentTools(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === AGENT_PAGES[1])
			expect(match?.actual).toContain('does not exist')
		}
		finally {
			await tree.dispose()
		}
	})
})

describe('docs skill budget check', () => {
	it('passes on the committed skill', async () => {
		const result = await checkSkill(repositoryRoot) as CheckResult
		expect(result.findings).toEqual([])
		expect(result.counts.skillLines).toBeLessThanOrEqual(MAX_LINES)
	})

	it('fails when the skill exceeds the line ceiling', async () => {
		const padding = Array.from({ length: MAX_LINES + 5 }).fill('extra').join(NL)
		const tree = await agentFixture({ skill: skillText() + NL + padding + NL })
		try {
			const result = await checkSkill(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'SKILL.md lines')
			expect(match?.expected).toBe(`at most ${MAX_LINES} lines`)
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a contract section is missing or an unknown section appears', async () => {
		const sections = REQUIRED_SECTIONS.filter(section => section !== 'Styling')
		const tree = await agentFixture({ sections, skill: skillText([...sections, 'Invented section']) })
		try {
			await writeFile(join(tree.root, 'docs/reference/skill-contract.json'), JSON.stringify({ maxBytes: MAX_BYTES, maxLines: MAX_LINES, recipes: [], schemaVersion: 1, sections: REQUIRED_SECTIONS, source: 'skills/frontend-architecture/SKILL.md' }))
			const result = await checkSkill(tree.root) as CheckResult
			const missing = result.findings.find(finding => finding.subject === 'Styling')
			expect(missing?.actual).toContain('required section is missing')
			const extra = result.findings.find(finding => finding.subject === 'Invented section')
			expect(extra?.actual).toContain('contract does not list')
		}
		finally {
			await tree.dispose()
		}
	})
})
