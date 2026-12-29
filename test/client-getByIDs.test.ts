import assert from "node:assert/strict"
import { test } from "node:test"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { createTestClient, docs } from "./utils.ts"

test("returns paginated response", async () => {
	const client = createTestClient()
	const res = await client.getByIDs([docs.default.id, docs.default2.id])
	assert.ok(Array.isArray(res.results))
})

test("includes filter", async () => {
	const client = createTestClient()
	await client.getByIDs([docs.default.id, docs.default2.id])
	assertLastFetchedContentAPI(client, {
		q: `[[in(document.id, ["${docs.default.id}", "${docs.default2.id}"])]]`,
	})
})
