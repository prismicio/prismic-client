import assert from "node:assert/strict"
import { test } from "node:test"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { createTestClient, docs } from "./utils.ts"

test("returns paginated response", async () => {
	const client = createTestClient()
	const res = await client.getByTag(docs.default.tags[0])
	assert.ok(Array.isArray(res.results))
})

test("includes filter", async () => {
	const client = createTestClient()
	await client.getByTag(docs.default.tags[0])
	assertLastFetchedContentAPI(client, {
		q: `[[any(document.tags, ["${docs.default.tags[0]}"])]]`,
	})
})
