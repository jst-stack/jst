import { checkRedirects } from '../check/redirects.mjs'
import { exitCode, report } from '../report.mjs'

export async function runRedirects(root, options, streams) {
	const started = Date.now()
	const result = await checkRedirects(root)
	const reported = report(result.findings, result.counts, Date.now() - started, streams, options.format)
	return exitCode(reported)
}
