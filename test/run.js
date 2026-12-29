import { spawn } from "node:child_process"
import { once } from "node:events"
import { readdirSync } from "node:fs"

import setup from "./setup.ts"

if (!process.env.E2E_PRISMIC_EMAIL || !process.env.E2E_PRISMIC_PASSWORD) {
	throw new Error(
		"Missing E2E_PRISMIC_EMAIL or E2E_PRISMIC_PASSWORD. See the .env.test.example file.",
	)
}

const filters = process.argv.slice(2)
const files = readdirSync("test")
	.filter((file) => file.endsWith(".test.ts"))
	.filter((file) => filters.length === 0 || filters.some((filter) => file.includes(filter)))
	.map((file) => `test/${file}`)

// Let an interrupted run reach the teardown.
process.on("SIGINT", () => {})

const teardown = await setup()
try {
	await run("ES modules", files)
	// The Migration API is slow and has low rate limits.
	await run(
		"CommonJS",
		files.filter((file) => !file.includes("writeClient-")),
		["--import", "./test/commonjs.js"],
	)
} finally {
	await teardown()
}

async function run(name, files, options = []) {
	if (files.length === 0) return
	console.info(`\nTesting the ${name} build`)
	const child = spawn(process.execPath, ["--test", "--test-reporter=spec", ...options, ...files], {
		stdio: "inherit",
	})
	const [code] = await once(child, "exit")
	if (code !== 0) process.exitCode = 1
}
