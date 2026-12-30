import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, docs } from "./utils.ts"

test("returns matching documents", async () => {
	const client = createTestClient()
	const tags = docs.default3.tags
	const res = await client.getBySomeTags(tags)
	assert.deepEqual(
		res.results.map((doc) => doc.id).sort(),
		[docs.default.id, docs.default2.id, docs.default3.id, docs.default4.id].sort(),
	)
})
