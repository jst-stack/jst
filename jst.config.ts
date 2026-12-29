import { defineConfig } from '@jst-stack/eslint-plugin'

export default defineConfig({
	exceptions: [
		{
			expires: '2027-06-30',
			files: ['src/root.tsx'],
			owner: 'platform',
			reason: 'Vite injects the trusted SVG sprite at build time.',
			rules: ['quality/no-dangerous-html'],
		},
	],
	styles: {
		moduleExtension: 'css',
	},
})
