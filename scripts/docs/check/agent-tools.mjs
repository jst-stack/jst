import { join } from 'node:path'
import { ReadFailure, readJson } from '../lib/errors.mjs'
import { loadPage } from '../lib/pages.mjs'
import { finding, fromReadFailure } from '../report.mjs'
import { readSkill } from '../sources/skill.mjs'

export const AGENT_TOOLS = Object.freeze(['jst_start_task', 'jst_scaffold_slice', 'jst_get_recipe', 'jst_get_section', 'jst_check'])
export const AGENT_PAGES = Object.freeze(['ai/index.md', 'ai/agent-workflow.md', 'reference/mcp-tools.md'])

export async function checkAgentTools(root) {
	let snapshot
	let skill
	try {
		snapshot = await readJson(join(root, 'docs/reference/mcp-tools.json'), 'MCP tool snapshot', join(root, 'docs/reference/mcp-tools.json'))
		skill = await readSkill(root)
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('agent-tools', error)], counts: { agentTools: 0 } }
		}
		throw error
	}
	const findings = []
	const declared = (snapshot.tools ?? []).map(tool => tool.name)
	for (const tool of AGENT_TOOLS) {
		if (!declared.includes(tool)) {
			findings.push(finding({
				actual: 'the integration server registers a tool the snapshot omits',
				check: 'agent-tools',
				expected: 'one snapshot record per registered tool',
				repair: 'add the tool to docs/reference/mcp-tools.json',
				source: 'jst-mcp/src/composition/mcp.ts',
				subject: tool,
			}))
		}
	}
	for (const name of declared) {
		if (!AGENT_TOOLS.includes(name)) {
			findings.push(finding({
				actual: 'the snapshot documents a tool the server does not register',
				check: 'agent-tools',
				expected: 'every documented tool registered by jst-mcp',
				repair: 'remove the record or register the tool',
				source: 'docs/reference/mcp-tools.json',
				subject: name,
			}))
		}
	}
	for (const tool of snapshot.tools ?? []) {
		if (typeof tool.purpose !== 'string' || tool.purpose.trim() === '') {
			findings.push(finding({
				actual: 'the tool record has no purpose',
				check: 'agent-tools',
				expected: 'a purpose for every tool',
				repair: 'add the purpose to docs/reference/mcp-tools.json',
				source: 'docs/reference/mcp-tools.json',
				subject: tool.name,
			}))
		}
		if (!Array.isArray(tool.inputs) || tool.inputs.length === 0) {
			findings.push(finding({
				actual: 'the tool record declares no inputs',
				check: 'agent-tools',
				expected: 'the declared inputs for every tool',
				repair: 'list the inputs in docs/reference/mcp-tools.json',
				source: 'docs/reference/mcp-tools.json',
				subject: tool.name,
			}))
		}
	}
	for (const page of AGENT_PAGES) {
		const loaded = await loadPage(root, page)
		if (loaded === null) {
			findings.push(finding({
				actual: 'the agent integration page does not exist',
				check: 'agent-tools',
				expected: 'the agent integration pages exist',
				repair: 'create the page described in the agent handbook',
				source: `docs/${page}`,
				subject: page,
			}))
			continue
		}
		for (const tool of AGENT_TOOLS) {
			if (!loaded.body.includes(tool)) {
				findings.push(finding({
					actual: 'the page never names the tool',
					check: 'agent-tools',
					expected: 'every tool named on the agent integration pages',
					repair: 'mention the tool or regenerate the agent-tools region',
					source: `docs/${page}`,
					subject: tool,
				}))
			}
		}
	}
	for (const section of skill.sections) {
		if (!snapshot.sections.includes(section)) {
			findings.push(finding({
				actual: 'the skill declares a section the snapshot omits',
				check: 'agent-tools',
				expected: 'one snapshot section per skill heading',
				repair: 'add the section to docs/reference/mcp-tools.json',
				source: 'skills/frontend-architecture/SKILL.md',
				subject: section,
			}))
		}
	}
	return { counts: { agentTools: declared.length }, findings }
}
