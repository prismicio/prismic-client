import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, docs } from "./utils.ts"

test("returns matching documents", async () => {
	const client = createTestClient()
	const ids = [docs.default.id, docs.default2.id]
	const res = await client.getByIDs(ids)
	assert.deepEqual(res.results.map((doc) => doc.id).sort(), [...ids].sort())
})
