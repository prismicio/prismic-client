import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, docs } from "./utils.ts"

test("returns matching documents", async () => {
	const client = createTestClient()
	const [tag] = docs.default.tags
	const res = await client.getByTag(tag)
	assert.deepEqual(
		res.results.map((doc) => doc.id).sort(),
		[docs.default.id, docs.default3.id, docs.default4.id].sort(),
	)
})
