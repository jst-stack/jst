import type { CheckResult, ConsumerMap, FieldRecords, PolicySchemaInfo } from './docs.types'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createTree, page } from '../docs/__fixtures__/tree.mjs'
import { checkConfiguration } from '../docs/check/configuration.mjs'
import { extractExamplePolicy } from '../docs/lib/example-policy.mjs'
import { validateNode } from '../docs/lib/schema.mjs'
import { readPolicySchema, resolveSchemaNode } from '../docs/sources/schema.mjs'

const repositoryRoot = join(import.meta.dirname, '..', '..')
const committed = JSON.parse(await readFile(join(repositoryRoot, 'docs/reference/configuration.fields.json'), 'utf8')) as FieldRecords

function baseRecords(): FieldRecords {
	return {
		fields: committed.fields.map(field => ({ ...field, consumers: ['c-1'] })),
		schemaVersion: 1,
		source: 'fixture',
	}
}

async function fixture(records: FieldRecords, consumers: ConsumerMap) {
	const tree = await createTree({
		'docs/reference/configuration.md': page('Configuration', 'reference', 'Fields live here.'),
		'docs/index.md': page('JST documentation', 'reference', '[Configuration](reference/configuration.md)'),
	})
	await writeFile(join(tree.root, 'reader.mjs'), `export const readKey = "readKey"${String.fromCharCode(10)}`)
	await writeFile(join(tree.root, 'docs/reference/configuration.fields.json'), JSON.stringify(records))
	await writeFile(join(tree.root, 'docs/reference/configuration.consumers.json'), JSON.stringify(consumers))
	return tree
}

function consumerMap(paths: string[]): ConsumerMap {
	const consumers: Record<string, { consumer: string, key: string, module: string, repository: string }[]> = {}
	for (const path of paths) {
		consumers[path] = [{ consumer: 'c-1', key: 'readKey', module: 'reader.mjs', repository: 'jst-stack/jst' }]
	}
	return { consumers, schemaVersion: 1 }
}

describe('docs configuration check', () => {
	it('passes when every schema path has a complete record with a valid example', async () => {
		const schema: PolicySchemaInfo = await readPolicySchema()
		const paths = schema.fields.map(field => field.path)
		const tree = await fixture(baseRecords(), consumerMap(paths))
		try {
			const result = await checkConfiguration(tree.root) as CheckResult
			expect(result.findings).toEqual([])
			expect(result.counts.fields).toBe(schema.fields.length)
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a schema path has no field record', async () => {
		const schema: PolicySchemaInfo = await readPolicySchema()
		const records = baseRecords()
		const dropped = records.fields.shift()
		const paths = schema.fields.map(field => field.path)
		const tree = await fixture(records, consumerMap(paths))
		try {
			const result = await checkConfiguration(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === dropped?.path)
			expect(match?.check).toBe('configuration')
			expect(match?.actual).toContain('no configuration field record')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a record names a path the schema does not declare', async () => {
		const schema: PolicySchemaInfo = await readPolicySchema()
		const records = baseRecords()
		records.fields.push({ ...records.fields[0], path: 'architecture.removedKey' })
		const paths = schema.fields.map(field => field.path)
		const tree = await fixture(records, consumerMap(paths))
		try {
			const result = await checkConfiguration(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'architecture.removedKey')
			expect(match?.actual).toContain('does not declare')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a record lists no consumer', async () => {
		const schema: PolicySchemaInfo = await readPolicySchema()
		const records = baseRecords()
		records.fields[0] = { ...records.fields[0], consumers: [] }
		const paths = schema.fields.map(field => field.path)
		const tree = await fixture(records, consumerMap(paths))
		try {
			const result = await checkConfiguration(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === records.fields[0].path)
			expect(match?.actual).toContain('no consumers')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when an example does not validate against the policy schema', async () => {
		const schema: PolicySchemaInfo = await readPolicySchema()
		const records = baseRecords()
		const index = records.fields.findIndex(field => field.path === 'limits.maxPublicApiExports')
		records.fields[index] = { ...records.fields[index], example: '"many"' }
		const paths = schema.fields.map(field => field.path)
		const tree = await fixture(records, consumerMap(paths))
		try {
			const result = await checkConfiguration(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'limits.maxPublicApiExports')
			expect(match?.actual).toContain('fails the policy schema')
		}
		finally {
			await tree.dispose()
		}
	})

	it('fails when a consumer module does not exist or does not read the key', async () => {
		const schema: PolicySchemaInfo = await readPolicySchema()
		const paths = schema.fields.map(field => field.path)
		const consumers = consumerMap(paths)
		const first = schema.fields[0].path
		consumers.consumers[first] = [{ consumer: 'c-1', key: 'absentKey', module: 'reader.mjs', repository: 'jst-stack/jst' }]
		const tree = await fixture(baseRecords(), consumers)
		try {
			const result = await checkConfiguration(tree.root) as CheckResult
			const match = result.findings.find(finding => finding.subject === 'c-1')
			expect(match?.actual).toContain('does not contain the key')
		}
		finally {
			await tree.dispose()
		}
	})

	it('validates the example policy against the published schema', async () => {
		const text = await readFile(join(repositoryRoot, 'docs/reference/example-policy.md'), 'utf8')
		const value: unknown = extractExamplePolicy(text)
		expect(value).not.toBeNull()
		const schema: PolicySchemaInfo = await readPolicySchema()
		const problems: string[] = []
		validateNode(schema.schema, value, 'policy', problems, (item: unknown) => resolveSchemaNode(schema.schema, item) as unknown)
		expect(problems).toEqual([])
	})
})
