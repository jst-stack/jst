import path from 'node:path'
import process from 'node:process'
import { reactRouter } from '@react-router/dev/vite'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons-ng'
import { defineConfig } from 'vitest/config'

const sourceMaps = process.env.JST_SOURCEMAP === '1'

export default defineConfig(({ mode }) => ({
	build: {
		sourcemap: sourceMaps,
	},
	test: {
		include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
	},
	plugins: [
		createSvgIconsPlugin({
			failOnError: true,
			htmlMode: 'none',
			iconDirs: [path.resolve(import.meta.dirname, 'src/shared/assets/icons')],
			symbolId: 'icon-[dir]-[name]',
		}),
		...(mode === 'test' ? [] : [reactRouter()]),
	],
	resolve: {
		alias: {
			'@': path.resolve(import.meta.dirname, './src'),
		},
	},
}))
