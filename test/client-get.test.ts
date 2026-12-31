import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient } from "./utils.ts"

test("returns paginated response", async () => {
	const client = createTestClient()
	const res = await client.get()
	assert.ok(Array.isArray(res.results))
})

test("does not include filters by default", async () => {
	const client = createTestClient()
	await client.get()
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assert.equal(new URL(url).searchParams.has("q"), false)
})
