import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ReadFailure, readJson } from '../lib/errors.mjs'
import { validateNode } from '../lib/schema.mjs'
import { finding, fromReadFailure } from '../report.mjs'
import { readPolicyDefaults } from '../sources/policy-defaults.mjs'
import { readPolicySchema, resolveSchemaNode } from '../sources/schema.mjs'

const REQUIRED_STATEMENTS = Object.freeze(['meaning', 'example', 'consumers'])

function stableStringify(value) {
	if (Array.isArray(value)) {
		return `[${value.map(stableStringify).join(',')}]`
	}
	if (value && typeof value === 'object') {
		return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(',')}}`
	}
	return JSON.stringify(value)
}

export async function checkConfiguration(root) {
	const findings = []
	let schema
	let defaults
	let records
	let consumers
	let workspaceRoot
	try {
		schema = await readPolicySchema()
		defaults = await readPolicyDefaults()
		records = await readJson(join(root, 'docs/reference/configuration.fields.json'), 'configuration fields', join(root, 'docs/reference/configuration.fields.json'))
		consumers = await readJson(join(root, 'docs/reference/configuration.consumers.json'), 'configuration consumers', join(root, 'docs/reference/configuration.consumers.json'))
		workspaceRoot = root.replace(/\/js-template$/u, '')
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('configuration', error)], counts: { fields: 0 } }
		}
		throw error
	}
	if (schema.unresolved.length > 0) {
		for (const item of schema.unresolved) {
			findings.push(finding({
				actual: `unresolved $ref ${item.target} at ${item.pointer}`,
				check: 'configuration',
				expected: 'every $ref inside the policy schema resolves',
				repair: 'fix the $ref pointer in schema/jst-policy.schema.json',
				source: schema.source,
				subject: item.pointer,
				fatal: true,
			}))
		}
	}
	const schemaPaths = new Set(schema.fields.map(field => field.path))
	const schemaByPath = new Map(schema.fields.map(field => [field.path, field]))
	const recordByPath = new Map((records.fields ?? []).map(field => [field.path, field]))
	for (const path of schemaPaths) {
		const record = recordByPath.get(path)
		if (!record) {
			findings.push(finding({
				actual: 'schema path has no configuration field record',
				check: 'configuration',
				expected: 'one record per resolved schema path in docs/reference/configuration.fields.json',
				repair: 'add the record to docs/reference/configuration.fields.json',
				source: schema.source,
				subject: path,
			}))
			continue
		}
		for (const statement of REQUIRED_STATEMENTS) {
			const value = record[statement]
			const empty = statement === 'consumers' ? !Array.isArray(value) || value.length === 0 : typeof value !== 'string' || value.trim() === ''
			if (empty) {
				findings.push(finding({
					actual: `the record has no ${statement}`,
					check: 'configuration',
					expected: `a non-empty ${statement} for every configuration field`,
					repair: `complete the ${statement} field in docs/reference/configuration.fields.json`,
					source: 'docs/reference/configuration.fields.json',
					subject: path,
				}))
			}
		}
		const node = schemaByPath.get(path)?.node
		if (typeof record.example === 'string' && record.example.trim() !== '') {
			let exampleValue = record.example
			try {
				exampleValue = JSON.parse(record.example)
			}
			catch {
				exampleValue = record.example
			}
			const problems = []
			validateNode(node, exampleValue, path, problems, item => resolveSchemaNode(schema.schema, item))
			if (problems.length > 0) {
				findings.push(finding({
					actual: `the example fails the policy schema: ${problems[0]}`,
					check: 'configuration',
					expected: 'an example that validates against schema/jst-policy.schema.json',
					repair: 'fix the example in docs/reference/configuration.fields.json',
					source: 'docs/reference/configuration.fields.json',
					subject: path,
				}))
			}
		}
		const derived = defaults.defaults[path]
		if (derived !== undefined && stableStringify(record.default) !== stableStringify(derived)) {
			findings.push(finding({
				actual: `recorded default ${stableStringify(record.default)}`,
				check: 'configuration',
				expected: `the default derived from the installed defaultPolicy: ${stableStringify(derived)}`,
				repair: 'update the default in docs/reference/configuration.fields.json to the derived value',
				source: defaults.source,
				subject: path,
			}))
		}
	}
	for (const record of records.fields ?? []) {
		if (!schemaPaths.has(record.path)) {
			findings.push(finding({
				actual: 'record for a path the policy schema does not declare',
				check: 'configuration',
				expected: 'no record for a path absent from the policy schema',
				repair: 'remove the stale record from docs/reference/configuration.fields.json',
				source: schema.source,
				subject: record.path,
			}))
		}
	}
	const consumerIds = new Map()
	for (const [path, list] of Object.entries(consumers.consumers ?? {})) {
		if (!schemaPaths.has(path)) {
			findings.push(finding({
				actual: 'consumer manifest entry for a path the policy schema does not declare',
				check: 'configuration',
				expected: 'every consumer manifest path resolves in the policy schema',
				repair: 'remove the stale entry from docs/reference/configuration.consumers.json',
				source: 'docs/reference/configuration.consumers.json',
				subject: path,
			}))
		}
		if (!Array.isArray(list) || list.length === 0) {
			findings.push(finding({
				actual: 'the path lists no consumer',
				check: 'configuration',
				expected: 'at least one consumer per policy path',
				repair: 'list the module that reads the path in docs/reference/configuration.consumers.json',
				source: 'docs/reference/configuration.consumers.json',
				subject: path,
			}))
			continue
		}
		for (const consumer of list) {
			consumerIds.set(consumer.consumer, consumer)
			const repository = consumer.repository === 'jst-stack/jst' ? root : join(workspaceRoot, repositoryFor(consumer.repository))
			const module = join(repository, consumer.module)
			if (!existsSync(module)) {
				findings.push(finding({
					actual: `the consumer module does not exist: ${consumer.module}`,
					check: 'configuration',
					expected: 'a consumer module that exists and reads the key',
					repair: 'point the consumer at the module that reads the key',
					source: 'docs/reference/configuration.consumers.json',
					subject: consumer.consumer,
				}))
				continue
			}
			const text = await readFile(module, 'utf8')
			if (!text.includes(consumer.key)) {
				findings.push(finding({
					actual: `the module does not contain the key ${consumer.key}`,
					check: 'configuration',
					expected: 'the listed consumer module reads the key it claims',
					repair: 'point the consumer at the module that reads the key, or remove the claim',
					source: consumer.module,
					subject: consumer.consumer,
				}))
			}
		}
	}
	for (const record of records.fields ?? []) {
		for (const id of record.consumers ?? []) {
			if (!consumerIds.has(id)) {
				findings.push(finding({
					actual: `the record lists consumer id ${id} that the consumer manifest does not declare`,
					check: 'configuration',
					expected: 'every consumer id resolves through docs/reference/configuration.consumers.json',
					repair: 'add the consumer record or remove the id from the field record',
					source: 'docs/reference/configuration.fields.json',
					subject: record.path,
				}))
			}
		}
	}
	return {
		counts: { fields: schemaPaths.size },
		findings,
	}
}

function repositoryFor(repository) {
	const map = {
		'jst-stack/eslint-plugin-architecture': 'eslint-plugin-architecture',
		'jst-stack/eslint-plugin-quality': 'eslint-plugin-quality',
		'jst-stack/eslint-plugin': 'eslint-plugin-jst',
		'jst-stack/create-jst': 'create-jst',
		'jst-stack/jst-mcp': 'jst-mcp',
		'jst-stack/jst': 'js-template',
	}
	return map[repository] ?? repository
}
