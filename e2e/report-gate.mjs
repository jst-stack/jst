import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const DEFAULTS = { maxSkipRatio: 0.1, minExecutedSmoke: 5 }
const REPORT_FILE = resolve('test-results/e2e-report.json')

export function buildReport(payload) {
	const profiles = {}
	const totals = { executed: 0, skipped: 0 }
	for (const suite of payload.suites ?? []) {
		collectSuite(suite, profiles, totals)
	}
	const total = totals.executed + totals.skipped
	return {
		executed: totals.executed,
		profiles,
		skipRatio: total > 0 ? totals.skipped / total : 0,
		skipped: totals.skipped,
		valid: false,
	}
}

export function validateReportShape(report) {
	const failures = []
	for (const key of ['executed', 'profiles', 'skipRatio', 'skipped', 'valid']) {
		if (!(key in report)) {
			failures.push(`Report is missing required key ${key}.`)
		}
	}
	if (!Number.isInteger(report.executed) || report.executed < 0) {
		failures.push('Report "executed" must be a non-negative integer.')
	}
	if (!Number.isInteger(report.skipped) || report.skipped < 0) {
		failures.push('Report "skipped" must be a non-negative integer.')
	}
	if (typeof report.skipRatio !== 'number' || report.skipRatio < 0 || report.skipRatio > 1) {
		failures.push('Report "skipRatio" must be a number between 0 and 1.')
	}
	if (typeof report.profiles !== 'object' || report.profiles === null) {
		failures.push('Report "profiles" must be an object.')
	}
	return failures
}

export function validateReport(report, thresholds) {
	const failures = [...validateReportShape(report)]
	if (report.executed + report.skipped === 0) {
		failures.push('No end-to-end tests were discovered.')
	}
	const smoke = report.profiles.smoke
	if (!smoke) {
		failures.push('The smoke profile is missing from the run.')
	}
	else if (smoke.skipped > 0) {
		failures.push('A smoke test was skipped; the smoke profile must always execute.')
	}
	else if (smoke.executed < thresholds.minExecutedSmoke) {
		failures.push(`Only ${smoke.executed} smoke tests executed; at least ${thresholds.minExecutedSmoke} are required.`)
	}
	if (report.skipRatio > thresholds.maxSkipRatio) {
		failures.push(`Skip ratio ${report.skipRatio.toFixed(3)} exceeds ${thresholds.maxSkipRatio}.`)
	}
	for (const [profile, bucket] of Object.entries(report.profiles)) {
		for (const skip of bucket.skips) {
			if (!skip.reason) {
				failures.push(`Skipped test "${skip.test}" in profile ${profile} has no declared reason.`)
			}
		}
	}
	report.valid = failures.length === 0
	return failures
}

function collectSuite(suite, profiles, totals) {
	for (const spec of suite.specs ?? []) {
		for (const testCase of spec.tests ?? []) {
			const profile = testCase.projectName ?? 'unknown'
			const bucket = profiles[profile] ?? { executed: 0, skipped: 0, skips: [] }
			profiles[profile] = bucket
			const status = testCase.status ?? testCase.results?.at(-1)?.status
			if (status === 'skipped') {
				bucket.skipped += 1
				bucket.skips.push({ reason: skipReason(testCase), test: spec.title })
				totals.skipped += 1
				continue
			}
			bucket.executed += 1
			totals.executed += 1
		}
	}
	for (const child of suite.suites ?? []) {
		collectSuite(child, profiles, totals)
	}
}

function skipReason(testCase) {
	const annotation = testCase.annotations?.find(item => item.type === 'skip' || item.type === 'fixme')
	const reason = annotation?.description?.trim()
	return reason || undefined
}

async function main() {
	const { values } = parseArgs({
		options: {
			'file': { default: REPORT_FILE, type: 'string' },
			'max-skip-ratio': { default: String(DEFAULTS.maxSkipRatio), type: 'string' },
			'min-executed-smoke': { default: String(DEFAULTS.minExecutedSmoke), type: 'string' },
		},
	})
	const report = buildReport(JSON.parse(await readFile(values.file, 'utf8')))
	const thresholds = {
		maxSkipRatio: Number(values['max-skip-ratio']),
		minExecutedSmoke: Number(values['min-executed-smoke']),
	}
	const failures = validateReport(report, thresholds)
	console.log(JSON.stringify({ failures, report }, null, '	'))
	if (failures.length > 0) {
		process.exitCode = 1
	}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	main()
}
