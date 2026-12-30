import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

export async function createTree(pages) {
	const root = await mkdtemp(join(tmpdir(), 'jst-docs-'))
	for (const [path, content] of Object.entries(pages)) {
		const target = join(root, path)
		await mkdir(dirname(target), { recursive: true })
		await writeFile(target, content, 'utf8')
	}
	return {
		async dispose() {
			await rm(root, { force: true, recursive: true })
		},
		root,
	}
}

export function page(title, audience, body) {
	return ['---', `title: ${title}`, `audience: ${audience}`, '---', '', `# ${title}`, '', body, ''].join(String.fromCharCode(10))
}

export function region(name, content) {
	const block = content === ''
		? [`<!-- docs:generated:${name} -->`, `<!-- /docs:generated:${name} -->`]
		: [`<!-- docs:generated:${name} -->`, '', content, '', `<!-- /docs:generated:${name} -->`]
	return block.join(String.fromCharCode(10))
}
