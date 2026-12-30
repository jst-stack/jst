import { createRequire } from 'node:module'
import { ReadFailure } from '../lib/errors.mjs'

const PACKAGE = '@jst-stack/eslint-plugin-architecture'

export const THIRD_PARTY_FAMILIES = Object.freeze([
	{ family: 'react-doctor', label: 'React Doctor guideline findings', tool: 'react-doctor' },
	{ family: 'stylelint', label: 'Stylelint naming findings', tool: 'stylelint' },
])

export async function readDiagnosticCodes() {
	let manifest
	try {
		const require = createRequire(import.meta.url)
		manifest = require(`${PACKAGE}/package.json`)
	}
	catch (error) {
		throw new ReadFailure(PACKAGE, `${PACKAGE}/package.json`, `cannot resolve ${PACKAGE}: ${error.message}`)
	}
	const exported = manifest.exports?.['./diagnostics']
	if (!exported) {
		throw new ReadFailure(`${PACKAGE} ./diagnostics`, `${PACKAGE}/package.json`, `${PACKAGE} declares no ./diagnostics export`)
	}
	let mod
	try {
		mod = await import(`${PACKAGE}/diagnostics`)
	}
	catch (error) {
		throw new ReadFailure(`${PACKAGE} ./diagnostics`, `${PACKAGE}/package.json`, `cannot import ${PACKAGE}/diagnostics: ${error.message}`)
	}
	const codes = mod.diagnosticCodes ?? mod.default
	if (!Array.isArray(codes) || codes.length === 0) {
		throw new ReadFailure(`${PACKAGE} ./diagnostics`, `${PACKAGE}/package.json`, `${PACKAGE}/diagnostics exports no code list`)
	}
	return {
		codes: [...codes].sort(),
		source: `${PACKAGE}/package.json#exports["./diagnostics"]`,
	}
}
