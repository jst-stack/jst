import { checkLinks } from '../check/links.mjs'
import { checkRedirects } from '../check/redirects.mjs'
import { exitCode, report } from '../report.mjs'

export async function runLinks(root, options, streams) {
	const started = Date.now()
	const links = await checkLinks(root)
	const redirects = await checkRedirects(root)
	const findings = [...links.findings, ...redirects.findings]
	const counts = { ...links.counts, ...redirects.counts }
	const result = report(findings, counts, Date.now() - started, streams, options.format)
	return exitCode(result)
}
