import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, docs, getSearches } from "./utils.ts"

test("returns paginated response", async () => {
	const client = createTestClient()
	const res = await client.getByType(docs.default.type)
	assert.ok(Array.isArray(res.results))
})

test("includes filter", async () => {
	const client = createTestClient()
	await client.getByType(docs.default.type)
	assert.equal(
		getSearches(client).at(-1)?.get("q"),
		`[[at(document.type, "${docs.default.type}")]]`,
	)
})
