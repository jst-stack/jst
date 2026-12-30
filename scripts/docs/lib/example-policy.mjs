const PUNCTUATION = new Set(['{', '}', '[', ']', ':', ','])

function tokenize(text) {
	const tokens = []
	let index = 0
	while (index < text.length) {
		const char = text[index]
		if (char === ' ' || char === String.fromCharCode(9) || char === String.fromCharCode(10) || char === String.fromCharCode(13)) {
			index += 1
			continue
		}
		const QUOTES = new Set([String.fromCharCode(39), String.fromCharCode(34), String.fromCharCode(96)])
		if (QUOTES.has(char)) {
			const quote = char
			let value = ''
			index += 1
			while (index < text.length && text[index] !== quote) {
				if (text[index] === '\\') {
					index += 1
				}
				value += text[index]
				index += 1
			}
			index += 1
			tokens.push({ type: 'value', value })
			continue
		}
		if (PUNCTUATION.has(char)) {
			tokens.push({ type: 'punctuation', value: char })
			index += 1
			continue
		}
		const word = /^[\w$.-]+/u.exec(text.slice(index))
		if (word === null) {
			throw new SyntaxError(`unexpected character ${char}`)
		}
		tokens.push({ type: 'value', value: word[0] })
		index += word[0].length
	}
	return tokens
}

function toValue(token) {
	if (token.value === 'true') {
		return true
	}
	if (token.value === 'false') {
		return false
	}
	if (token.value === 'null') {
		return null
	}
	if (/^-?\d+(?:\.\d+)?$/u.test(token.value)) {
		return Number(token.value)
	}
	return token.value
}

function parseValue(tokens, state) {
	const token = tokens[state.index]
	if (token === undefined) {
		throw new SyntaxError('unexpected end of literal')
	}
	if (token.type === 'punctuation' && token.value === '{') {
		state.index += 1
		const object = {}
		while (tokens[state.index] !== undefined && tokens[state.index].value !== '}') {
			const key = tokens[state.index]
			state.index += 1
			if (tokens[state.index]?.value !== ':') {
				throw new SyntaxError('expected a colon after the key')
			}
			state.index += 1
			object[key.value] = parseValue(tokens, state)
			if (tokens[state.index]?.value === ',') {
				state.index += 1
			}
		}
		state.index += 1
		return object
	}
	if (token.type === 'punctuation' && token.value === '[') {
		state.index += 1
		const array = []
		while (tokens[state.index] !== undefined && tokens[state.index].value !== ']') {
			array.push(parseValue(tokens, state))
			if (tokens[state.index]?.value === ',') {
				state.index += 1
			}
		}
		state.index += 1
		return array
	}
	state.index += 1
	return toValue(token)
}

function parseLiteral(text) {
	const tokens = tokenize(text)
	const state = { index: 0 }
	const value = parseValue(tokens, state)
	if (state.index !== tokens.length) {
		throw new SyntaxError('unexpected trailing content')
	}
	return value
}

export function extractExamplePolicy(pageText) {
	const start = pageText.indexOf(`${String.fromCharCode(96, 96, 96)}ts`)
	if (start === -1) {
		return null
	}
	const bodyStart = pageText.indexOf(String.fromCharCode(10), start) + 1
	const end = pageText.indexOf(String.fromCharCode(96, 96, 96), bodyStart)
	if (end === -1) {
		return null
	}
	const block = pageText.slice(bodyStart, end)
	const call = block.indexOf('defineConfig(')
	if (call === -1) {
		return null
	}
	const open = call + 'defineConfig('.length
	let depth = 0
	for (let index = open; index < block.length; index += 1) {
		const char = block[index]
		if (char === '(') {
			depth += 1
		}
		if (char === ')') {
			if (depth === 0) {
				return parseLiteral(block.slice(open, index))
			}
			depth -= 1
		}
	}
	return null
}
