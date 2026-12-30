function escapeCell(value) {
	return String(value).replace(/\\/gu, '\\\\').replace(/\|/gu, '\\|').replace(/\r?\n/gu, ' ')
}

export function renderTable(headers, rows) {
	const head = `| ${headers.map(escapeCell).join(' | ')} |`
	const divider = `| ${headers.map(() => '---').join(' | ')} |`
	const body = rows.map(row => `| ${row.map(escapeCell).join(' | ')} |`)
	return [head, divider, ...body].join('\n')
}

export function code(value) {
	return String(value).length === 0 ? '' : `\`${String(value)}\``
}
