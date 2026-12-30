import { readJson } from '../lib/errors.mjs'
import { renderTable } from '../lib/table.mjs'

export const LAYERS = Object.freeze(['model', 'mapper', 'parser', 'repository adapter', 'service', 'view model', 'component', 'route'])

export async function readLayerMap(root) {
	return readJson(`${root}/docs/guides/testing.layer-map.json`, 'layer map', `${root}/docs/guides/testing.layer-map.json`)
}

export async function generateTestLayerTable(root) {
	const mapping = await readLayerMap(root)
	const rows = mapping.layers.map(layer => [
		layer.layer,
		layer.testType,
		layer.asserts,
		layer.mocking,
		layer.naming,
	])
	return renderTable(['Layer', 'Test type', 'What it asserts', 'Allowed substitution', 'File naming'], rows)
}
