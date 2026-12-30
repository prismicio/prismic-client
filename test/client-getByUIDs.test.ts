import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, docs } from "./utils.ts"

test("returns matching documents", async () => {
	const client = createTestClient()
	const { type, uid } = docs.default
	const res = await client.getByUIDs(type, [uid, docs.default2.uid])
	assert.deepEqual(
		res.results.map((doc) => doc.id).sort(),
		[docs.default.id, docs.default2.id].sort(),
	)
})
