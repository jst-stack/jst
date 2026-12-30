import { readJson } from '../lib/errors.mjs'
import { renderTable } from '../lib/table.mjs'

export async function generateCompatibilityTable(root) {
	const manifest = await readJson(`${root}/jst.compatibility.json`, 'compatibility manifest', `${root}/jst.compatibility.json`)
	const rows = [
		['template', manifest.template?.releaseTag ?? '', manifest.template?.version ?? ''],
		['node', manifest.runtime?.node ?? '', ''],
		['npm', manifest.packageManagers?.npm ?? '', ''],
		['pnpm', manifest.packageManagers?.pnpm ?? '', ''],
		...Object.entries(manifest.packages ?? {}).map(([name, range]) => [name, range, '']),
	]
	return renderTable(['Subject', 'Pinned range', 'Version'], rows)
}
