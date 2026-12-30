import { join } from 'node:path'
import { ReadFailure, readJson } from '../lib/errors.mjs'
import { loadPages } from '../lib/pages.mjs'
import { parseRegions } from '../lib/regions.mjs'
import { finding, fromReadFailure } from '../report.mjs'

const ECOSYSTEM_PAGE = 'concepts/ecosystem.md'
const REGION = 'ecosystem-table'

function parseRows(region) {
	return region.split('\n')
		.filter(line => line.trim().startsWith('|'))
		.slice(2)
		.map(line => line.trim().replace(/^\|/u, '').replace(/\|$/u, '').split('|').map(cell => cell.trim()))
		.filter(cells => cells.length >= 3 && cells[0] !== '')
}

export async function readEcosystem(root) {
	const catalogPath = join(root, 'docs/reference/ecosystem.catalog.json')
	const manifestPath = join(root, 'jst.compatibility.json')
	const catalog = await readJson(catalogPath, 'ecosystem catalog')
	const manifest = await readJson(manifestPath, 'compatibility manifest')
	if (!Array.isArray(catalog.repositories) || catalog.repositories.length === 0) {
		throw new ReadFailure('ecosystem catalog', catalogPath, 'ecosystem catalog declares no repositories')
	}
	if (!manifest.packages || typeof manifest.packages !== 'object') {
		throw new ReadFailure('compatibility packages', manifestPath, 'compatibility manifest declares no packages')
	}
	return { catalog, manifest }
}

export async function checkEcosystem(root, shared) {
	const findings = []
	let data
	try {
		data = await readEcosystem(root)
	}
	catch (error) {
		if (error instanceof ReadFailure) {
			return { findings: [fromReadFailure('ecosystem', error)], counts: { ecosystemPackages: 0 } }
		}
		throw error
	}
	const { catalog, manifest } = data
	const packages = catalog.repositories.filter(record => typeof record.package === 'string')
	const packageNames = new Set(packages.map(record => record.package))
	for (const name of packages.map(record => record.package)) {
		if (packages.filter(record => record.package === name).length > 1) {
			const canonical = packages.filter(record => record.package === name && record.status === 'canonical')
			if (canonical.length !== 1) {
				findings.push(finding({
					actual: `package ${name} has ${canonical.length} canonical checkouts`,
					check: 'ecosystem',
					expected: 'exactly one canonical checkout per published package',
					repair: 'mark exactly one record canonical in docs/reference/ecosystem.catalog.json',
					source: 'docs/reference/ecosystem.catalog.json',
					subject: name,
				}))
			}
		}
	}
	for (const name of Object.keys(manifest.packages)) {
		if (!packageNames.has(name)) {
			findings.push(finding({
				actual: 'versioned package has no ecosystem catalog record',
				check: 'ecosystem',
				expected: 'one catalog record per package in jst.compatibility.json',
				repair: 'add the record to docs/reference/ecosystem.catalog.json',
				source: 'jst.compatibility.json',
				subject: name,
			}))
		}
	}
	const pages = shared?.pages ?? await loadPages(root)
	const page = pages.find(item => item.path === ECOSYSTEM_PAGE)
	if (!page) {
		findings.push(finding({
			actual: 'the ecosystem page is missing',
			check: 'ecosystem',
			expected: `docs/${ECOSYSTEM_PAGE} with a generated ${REGION} region`,
			repair: `create docs/${ECOSYSTEM_PAGE}`,
			source: `docs/${ECOSYSTEM_PAGE}`,
			subject: ECOSYSTEM_PAGE,
		}))
		return { counts: { ecosystemPackages: packages.length, pages: pages.length }, findings }
	}
	const region = parseRegions(page.body).regions.find(item => item.name === REGION)
	if (!region) {
		findings.push(finding({
			actual: `no ${REGION} region`,
			check: 'ecosystem',
			expected: `generated region ${REGION} in docs/${ECOSYSTEM_PAGE}`,
			repair: 'add the region markers and run npm run docs:generate',
			source: `docs/${ECOSYSTEM_PAGE}`,
			subject: `${ECOSYSTEM_PAGE}#docs:generated:${REGION}`,
		}))
		return { counts: { ecosystemPackages: packages.length, pages: pages.length }, findings }
	}
	const rows = parseRows(region.content)
	const rowKeys = new Set(rows.map(cells => cells[0]))
	for (const record of catalog.repositories) {
		if (!rowKeys.has(record.repository)) {
			findings.push(finding({
				actual: 'catalog record has no row on the ecosystem page',
				check: 'ecosystem',
				expected: 'one row per catalog record',
				repair: 'run npm run docs:generate and commit the region',
				source: 'docs/reference/ecosystem.catalog.json',
				subject: `${record.repository} (${record.checkout})`,
			}))
		}
	}
	const known = new Set(catalog.repositories.map(record => record.repository))
	for (const cells of rows) {
		if (!known.has(cells[0])) {
			findings.push(finding({
				actual: 'row names a repository the catalog does not declare',
				check: 'ecosystem',
				expected: 'every row names a catalog repository',
				repair: 'remove the row or add the catalog record',
				source: `docs/${ECOSYSTEM_PAGE}`,
				subject: cells[0],
			}))
		}
	}
	return { counts: { ecosystemPackages: packages.length, pages: pages.length }, findings }
}
