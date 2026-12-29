// Runs the tests with new Prismic repositories. Once Node.js 22 support ends,
// `--test-global-setup` can replace this file.
import process from "node:process"
import { pipeline } from "node:stream/promises"
import { run } from "node:test"
import { spec } from "node:test/reporters"

import { Repository } from "./prismic.ts"
import { createContext } from "./setup.ts"

if (!process.env.E2E_PRISMIC_EMAIL || !process.env.E2E_PRISMIC_PASSWORD) {
	throw new Error(
		"Missing E2E_PRISMIC_EMAIL or E2E_PRISMIC_PASSWORD. See the .env.test.example file.",
	)
}

const names = process.argv.slice(2)
const globPatterns =
	names.length > 0 ? names.map((name) => `test/*${name}*.test.ts`) : ["test/*.test.ts"]

// An interrupted run stops the tests and continues to the deletion.
const interruption = new AbortController()
process.on("SIGINT", () => interruption.abort())

const repositories = [new Repository(), new Repository()] as const
try {
	process.env.TEST_CONTEXT = JSON.stringify(await createContext(...repositories))
	const tests = run({
		globPatterns,
		concurrency: true,
		timeout: 600_000,
		signal: interruption.signal,
	})
	tests.on("test:fail", () => {
		process.exitCode = 1
	})
	await pipeline(tests, new spec(), process.stdout, { end: false })
} finally {
	await Promise.all(
		repositories.map((repository) =>
			repository.delete().catch((error) => {
				console.error(`Could not delete ${repository.name}:`, error)
				process.exitCode = 1
			}),
		),
	)
}
