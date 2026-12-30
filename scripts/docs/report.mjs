import process from 'node:process'

const REQUIRED = ['check', 'subject', 'expected', 'actual', 'repair', 'source']

export const EXIT_PASS = 0
export const EXIT_FINDINGS = 1
export const EXIT_FAILURE = 2

export function finding(fields) {
	for (const key of REQUIRED) {
		if (typeof fields[key] !== 'string' || fields[key].trim() === '') {
			throw new TypeError(`finding field "${key}" must be a non-empty string`)
		}
	}
	return Object.freeze({
		actual: fields.actual,
		check: fields.check,
		expected: fields.expected,
		fatal: fields.fatal === true,
		repair: fields.repair,
		source: fields.source,
		subject: fields.subject,
	})
}

export function fromReadFailure(check, failure) {
	return finding({
		actual: failure.reason,
		check,
		expected: `a readable source of truth for ${failure.subject}`,
		fatal: true,
		repair: 'restore or repoint the artifact named in source',
		source: failure.source,
		subject: failure.subject,
	})
}

function compare(findings) {
	return [...findings].sort((left, right) => {
		if (left.check !== right.check) {
			return left.check < right.check ? -1 : 1
		}
		if (left.subject !== right.subject) {
			return left.subject < right.subject ? -1 : 1
		}
		return 0
	})
}

export function report(findings, summary, durationMs, streams = process, format = 'pretty') {
	const ordered = compare(findings)
	const result = Object.freeze({
		durationMs,
		findings: ordered,
		ok: ordered.length === 0,
		summary: { ...summary },
	})
	const text = format === 'json' ? formatJson(result) : formatPretty(result)
	streams.stdout.write(text + String.fromCharCode(10))
	return result
}

export function exitCode(result) {
	if (result.findings.some(item => item.fatal)) {
		return EXIT_FAILURE
	}
	return result.findings.length === 0 ? EXIT_PASS : EXIT_FINDINGS
}

function formatPretty(result) {
	const lines = []
	for (const item of result.findings) {
		lines.push(`[${item.check}] ${item.subject}`)
		lines.push(`  expected: ${item.expected}`)
		lines.push(`  actual:   ${item.actual}`)
		lines.push(`  repair:   ${item.repair}`)
		lines.push(`  source:   ${item.source}`)
	}
	const summary = Object.entries(result.summary).map(([key, value]) => `${key}=${value}`).join(' ')
	lines.push(`${result.ok ? 'ok' : 'failed'} ${summary} ${result.durationMs}ms`)
	return lines.join(String.fromCharCode(10))
}

function formatJson(result) {
	return JSON.stringify(result, null, '\t')
}
