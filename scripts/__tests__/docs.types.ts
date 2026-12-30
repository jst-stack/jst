interface Finding {
	actual: string
	check: string
	expected: string
	fatal: boolean
	repair: string
	source: string
	subject: string
}

export interface CheckResult {
	counts: Record<string, number>
	findings: Finding[]
}

interface FieldRecord {
	consumers?: string[]
	example: string
	path: string
	source?: string
	type: string
}

export interface FieldRecords {
	fields: FieldRecord[]
	schemaVersion: number
	source: string
}

interface ConsumerEntry {
	consumer: string
	key: string
	module: string
	repository: string
}

export interface ConsumerMap {
	consumers: Record<string, ConsumerEntry[]>
	schemaVersion: number
}

interface LayerRow {
	asserts: string
	layer: string
	mocking: string
	naming: string
	roleDirectories?: string[]
	testType: string
}

export interface LayerMap {
	layers: LayerRow[]
	schemaVersion: number
	source: string
}

interface SchemaField {
	path: string
	type: string
}

export interface PolicySchemaInfo {
	fields: SchemaField[]
	schema: unknown
	source: string
	unresolved: string[]
}
