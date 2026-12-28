import path from 'node:path'
import process from 'node:process'
import { defineConfig, devices } from '@playwright/test'

const isCI = Boolean(process.env.CI)
const port = Number(process.env.PLAYWRIGHT_PORT ?? 4173)
const e2eRoot = import.meta.dirname
const reportPath = path.resolve(e2eRoot, '..', 'test-results', 'e2e-report.json')

const E2E_PROFILES = ['smoke', 'integration', 'authenticated', 'live'] as const

export default defineConfig({
	testDir: e2eRoot,
	fullyParallel: true,
	forbidOnly: isCI,
	retries: isCI ? 1 : 0,
	workers: isCI ? 1 : undefined,
	reporter: [['json', { outputFile: reportPath }], ['html', { open: 'never' }]],
	timeout: 30_000,
	use: {
		baseURL: `http://localhost:${port}`,
		screenshot: 'only-on-failure',
		trace: 'on-first-retry',
	},
	projects: E2E_PROFILES.map(name => ({
		name,
		testMatch: `${name}/**/*.spec.ts`,
		use: { ...devices['Desktop Chrome'] },
	})),
	webServer: {
		command: isCI ? 'npm start' : 'npm run build && npm start',
		env: { PORT: String(port) },
		port,
		reuseExistingServer: false,
		timeout: 60_000,
	},
})
