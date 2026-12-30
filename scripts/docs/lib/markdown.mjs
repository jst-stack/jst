const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/u

export function parseFrontMatter(text) {
	const match = FRONT_MATTER.exec(text)
	if (!match) {
		return { data: {}, body: text, lineOffset: 0 }
	}
	const data = {}
	for (const line of match[1].split(/\r?\n/u)) {
		const at = line.indexOf(':')
		if (at === -1) {
			continue
		}
		const key = line.slice(0, at).trim()
		if (key === '') {
			continue
		}
		data[key] = line.slice(at + 1).trim().replace(/^['"]|['"]$/gu, '')
	}
	const lineOffset = match[0].split(/\r?\n/u).length - 1
	return { data, body: text.slice(match[0].length), lineOffset }
}

export function anchorFor(text) {
	return text
		.trim()
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\s-]/gu, '')
		.replace(/\s+/gu, '-')
}

export function extractHeadings(body) {
	const headings = []
	let fenced = false
	for (const [index, line] of body.split(/\r?\n/u).entries()) {
		if (/^\s*```/u.test(line)) {
			fenced = !fenced
			continue
		}
		if (fenced) {
			continue
		}
		const match = /^(#{1,6})\s+(\S(?:.*\S)?)\s*$/u.exec(line)
		if (!match) {
			continue
		}
		const text = match[2].replace(/\s+#+\s*$/u, '').trim()
		headings.push({ anchor: anchorFor(text), level: match[1].length, line: index, text })
	}
	return headings
}

export function extractLinks(body) {
	const links = []
	let fenced = false
	for (const [index, line] of body.split(/\r?\n/u).entries()) {
		if (/^\s*```/u.test(line)) {
			fenced = !fenced
			continue
		}
		if (fenced) {
			continue
		}
		const pattern = /(!?)\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/gu
		for (const match of line.matchAll(pattern)) {
			links.push({ image: match[1] === '!', line: index, target: match[2] })
		}
	}
	return links
}

export function parsePage(text) {
	const front = parseFrontMatter(text)
	const headings = extractHeadings(front.body)
	const links = extractLinks(front.body)
	const h1 = headings.filter(heading => heading.level === 1)
	return {
		audience: front.data.audience ?? null,
		body: front.body,
		headings,
		links,
		title: front.data.title ?? null,
		h1Count: h1.length,
		h1Text: h1.length > 0 ? h1[0].text : null,
	}
}
