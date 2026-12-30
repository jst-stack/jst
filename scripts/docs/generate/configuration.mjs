import { readJson } from '../lib/errors.mjs'
import { code, renderTable } from '../lib/table.mjs'
import { readPolicySchema } from '../sources/schema.mjs'

function formatDefault(value) {
	if (value === null || value === undefined) {
		return 'no default'
	}
	if (Array.isArray(value) || typeof value === 'object') {
		return code(JSON.stringify(value))
	}
	return code(String(value))
}

export async function generateConfigurationFields(root) {
	const schema = await readPolicySchema()
	const records = await readJson(`${root}/docs/reference/configuration.fields.json`, 'configuration fields', `${root}/docs/reference/configuration.fields.json`)
	const byPath = new Map(records.fields.map(field => [field.path, field]))
	const rows = schema.fields.map((field) => {
		const record = byPath.get(field.path)
		return [
			code(field.path),
			record?.meaning ?? '',
			formatDefault(record?.default),
			record?.example ?? '',
			(record?.consumers ?? []).join(', '),
		]
	})
	return renderTable(['Field', 'Meaning', 'Default', 'Example', 'Consumers'], rows)
}
