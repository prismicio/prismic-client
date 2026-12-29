// Runs the tests with new Prismic repositories. Once Node.js 22 support ends,
// `--test-global-setup` can replace this file.
import { spawn } from "node:child_process"
import { once } from "node:events"
import process from "node:process"

import { Repository } from "./prismic.ts"
import { createContext } from "./setup.ts"

if (!process.env.E2E_PRISMIC_EMAIL || !process.env.E2E_PRISMIC_PASSWORD) {
	throw new Error(
		"Missing E2E_PRISMIC_EMAIL or E2E_PRISMIC_PASSWORD. See the .env.test.example file.",
	)
}

const names = process.argv.slice(2)
const files = names.length > 0 ? names.map((name) => `test/*${name}*.test.ts`) : ["test/*.test.ts"]

// An interrupted run continues to the deletion.
process.on("SIGINT", () => {})

const repositories = [new Repository(), new Repository()] as const
try {
	process.env.TEST_CONTEXT = JSON.stringify(await createContext(...repositories))
	const options = ["--test", "--test-reporter=spec", "--test-timeout=600000"]
	const tests = spawn(process.execPath, [...options, ...files], { stdio: "inherit" })
	const [code] = await once(tests, "exit")
	process.exitCode = code ?? 1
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
