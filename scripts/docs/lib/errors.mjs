export class ReadFailure extends Error {
	constructor(subject, source, reason) {
		super(reason)
		this.name = 'ReadFailure'
		this.subject = subject
		this.source = source
		this.reason = reason
	}
}

export async function readText(path, subject, source = path) {
	try {
		return await (await import('node:fs/promises')).readFile(path, 'utf8')
	}
	catch (error) {
		throw new ReadFailure(subject, source, `cannot read ${path}: ${error.message}`)
	}
}

export async function readJson(path, subject, source = path) {
	const text = await readText(path, subject, source)
	try {
		return JSON.parse(text)
	}
	catch (error) {
		throw new ReadFailure(subject, source, `invalid JSON in ${path}: ${error.message}`)
	}
}
