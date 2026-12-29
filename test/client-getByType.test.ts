import assert from "node:assert/strict"
import { test } from "node:test"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { createTestClient, docs } from "./utils.ts"

test("returns paginated response", async () => {
	const client = createTestClient()
	const res = await client.getByType(docs.default.type)
	assert.ok(Array.isArray(res.results))
})

test("includes filter", async () => {
	const client = createTestClient()
	await client.getByType(docs.default.type)
	assertLastFetchedContentAPI(client, {
		q: `[[at(document.type, "${docs.default.type}")]]`,
	})
})
