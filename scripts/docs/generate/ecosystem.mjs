import { readEcosystem } from '../check/ecosystem.mjs'
import { code, renderTable } from '../lib/table.mjs'

export async function generateEcosystem(root) {
	const { catalog, manifest } = await readEcosystem(root)
	const rows = [...catalog.repositories]
		.sort((left, right) => left.repository.localeCompare(right.repository)
			|| left.checkout.localeCompare(right.checkout))
		.map((record) => {
			const pinned = record.package && manifest.packages[record.package] ? manifest.packages[record.package] : 'not versioned'
			return [
				record.repository,
				code(record.checkout),
				record.package ? code(record.package) : 'none',
				pinned,
				record.status,
				record.responsibility,
			]
		})
	return renderTable(['Repository', 'Checkout', 'Package', 'Pinned version', 'Status', 'Responsibility'], rows)
}
