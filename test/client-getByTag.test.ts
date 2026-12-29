import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, docs, getSearches } from "./utils.ts"

test("returns paginated response", async () => {
	const client = createTestClient()
	const res = await client.getByTag(docs.default.tags[0])
	assert.ok(Array.isArray(res.results))
})

test("includes filter", async () => {
	const client = createTestClient()
	await client.getByTag(docs.default.tags[0])
	assert.equal(
		getSearches(client).at(-1)?.get("q"),
		`[[any(document.tags, ["${docs.default.tags[0]}"])]]`,
	)
})
