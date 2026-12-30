import { LAYERS, readLayerMap } from '../generate/layers.mjs'
import { ReadFailure } from '../lib/errors.mjs'
import { loadPage } from '../lib/pages.mjs'
import { finding, fromReadFailure } from '../report.mjs'
import { readPolicyDefaults } from '../sources/policy-defaults.mjs'

const REQUIRED = Object.freeze(['layer', 'testType', 'asserts', 'mocking', 'naming'])

export async function checkLayers(root) {
	let mapping
	let defaults
	try {
		mapping = await readLayerMap(root)
		defaults = await readPolicyDefaults()
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('layers', error)], counts: { layers: 0 } }
		}
		throw error
	}
	const findings = []
	const layers = mapping.layers ?? []
	const present = new Set(layers.map(layer => layer.layer))
	const policyRoles = new Set(Object.keys(defaults.defaults).filter(key => key.startsWith('files.roleDirectories.')).map(key => key.slice('files.roleDirectories.'.length)))
	for (const layer of LAYERS) {
		if (!present.has(layer)) {
			findings.push(finding({
				actual: 'the layer map declares no row for the layer',
				check: 'layers',
				expected: 'one row per documented integration layer',
				repair: 'add the row to docs/guides/testing.layer-map.json',
				source: 'docs/guides/testing.layer-map.json',
				subject: layer,
			}))
		}
	}
	for (const layer of layers) {
		for (const key of REQUIRED) {
			if (typeof layer[key] !== 'string' || layer[key].trim() === '') {
				findings.push(finding({
					actual: `the row has no ${key}`,
					check: 'layers',
					expected: `a non-empty ${key} per layer`,
					repair: `complete the ${key} field in docs/guides/testing.layer-map.json`,
					source: 'docs/guides/testing.layer-map.json',
					subject: layer.layer,
				}))
			}
		}
		const substitute = String(layer.mocking ?? '').toLowerCase()
		if (substitute !== '' && !substitute.startsWith('no substitution') && substitute.includes(layer.layer.toLowerCase())) {
			findings.push(finding({
				actual: 'the row names the layer under test as its own substitute',
				check: 'layers',
				expected: 'a substitution boundary that never substitutes the layer under test',
				repair: 'name the collaborator the test replaces instead of the layer itself',
				source: 'docs/guides/testing.layer-map.json',
				subject: layer.layer,
			}))
		}
		if (!Array.isArray(layer.roleDirectories) || layer.roleDirectories.length === 0) {
			findings.push(finding({
				actual: 'the row names no role directory',
				check: 'layers',
				expected: 'the policy role directories that make up the layer',
				repair: 'list the role directories for the layer',
				source: 'docs/guides/testing.layer-map.json',
				subject: layer.layer,
			}))
			continue
		}
		for (const role of layer.roleDirectories) {
			if (!policyRoles.has(role)) {
				findings.push(finding({
					actual: 'the row names a role directory the installed policy does not declare',
					check: 'layers',
					expected: 'every documented role directory declared in files.roleDirectories',
					repair: 'correct the role directory name or update the policy',
					source: defaults.source,
					subject: `${layer.layer} -> ${role}`,
				}))
			}
		}
	}
	const page = await loadPage(root, 'guides/testing.md')
	if (page === null) {
		findings.push(finding({
			actual: 'the testing guide does not exist',
			check: 'layers',
			expected: 'a testing guide with the test-layer-table region',
			repair: 'create docs/guides/testing.md',
			source: 'docs/guides/testing.md',
			subject: 'guides/testing.md',
		}))
		return { counts: { layers: layers.length }, findings }
	}
	for (const layer of LAYERS) {
		if (!page.body.includes(layer)) {
			findings.push(finding({
				actual: 'the testing guide never names the layer',
				check: 'layers',
				expected: 'every integration layer named in the testing guide',
				repair: 'name the layer in docs/guides/testing.md',
				source: 'docs/guides/testing.md',
				subject: layer,
			}))
		}
	}
	const covered = new Set(layers.flatMap(layer => layer.roleDirectories ?? []))
	for (const role of policyRoles) {
		if (covered.has(role)) {
			continue
		}
		findings.push(finding({
			actual: 'a declared role directory belongs to no documented test layer',
			check: 'layers',
			expected: 'every policy role directory assigned to a layer in the layer map',
			repair: 'assign the role directory to a layer in docs/guides/testing.layer-map.json',
			source: defaults.source,
			subject: role,
		}))
	}
	return { counts: { layers: layers.length, roleDirectories: policyRoles.size }, findings }
}
