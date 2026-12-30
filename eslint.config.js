import antfu from '@antfu/eslint-config'
import jst from '@jst-stack/eslint-plugin'
import policy from './jst.config.ts'

const SHARED_PLUGINS = new Map([['@stylistic', 'style'], ['@typescript-eslint', 'ts']])

function alignSharedPlugins(config) {
	const plugins = {}
	for (const [name, plugin] of Object.entries(config.plugins ?? {})) {
		if (!SHARED_PLUGINS.has(name)) {
			plugins[name] = plugin
		}
	}
	const rules = {}
	for (const [name, value] of Object.entries(config.rules ?? {})) {
		const shared = [...SHARED_PLUGINS].find(([prefix]) => name.startsWith(`${prefix}/`))
		rules[shared ? `${shared[1]}/${name.slice(shared[0].length + 1)}` : name] = value
	}
	const files = config.files?.map(pattern => pattern.startsWith('**/') ? `src/${pattern}` : pattern)
	return { ...config, files, plugins, rules }
}

export default antfu(
	{
		react: true,
		typescript: {
			parserOptions: {
				projectService: {
					allowDefaultProject: ['./*.js', './*.ts'],
					defaultProject: 'tsconfig.json',
				},
			},
			tsconfigPath: 'tsconfig.json',
			overridesTypeAware: {
				'ts/no-misused-promises': ['error', {
					checksVoidReturn: { attributes: false },
				}],
				'ts/promise-function-async': 'off',
				'ts/strict-boolean-expressions': 'off',
			},
		},
		lessOpinionated: true,
		stylistic: {
			indent: 'tab',
			quotes: 'single',
			semi: false,
		},
		formatters: {
			html: true,
			css: true,
		},
		ignores: [
			'.codebase-memory/**',
			'.react-router/**',
			'build/**',
			'docs/**',
			'coverage/**',
			'playwright-report/**',
			'showcase/**',
			'test-results/**',
		],
		rules: {
			'no-console': ['error', { allow: ['log', 'error'] }],
		},
	},
	{
		linterOptions: {
			reportUnusedDisableDirectives: 'error',
		},
	},
	{
		files: ['src/**/*.entry.tsx'],
		rules: {
			'react-refresh/only-export-components': ['error', { extraHOCs: ['reatomComponent'] }],
		},
	},
	...jst.createConfig(policy).map(alignSharedPlugins),
	{
		files: ['scripts/**/*.{js,mjs,ts}', 'scripts/**/__tests__/**/*.ts', 'e2e/**/*.ts'],
		rules: {
			// Generators and integration tests embed complete source fixtures
			// that must remain byte-exact.
			'style/max-len': ['error', {
				code: 120,
				ignoreRegExpLiterals: true,
				ignoreStrings: true,
				ignoreTemplateLiterals: true,
				ignoreUrls: true,
				tabWidth: 4,
			}],
		},
	},
)
