import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, docs } from "./utils.ts"

test("returns the matching document", async () => {
	const client = createTestClient()
	const { id, type, uid } = docs.default
	const res = await client.getByUID(type, uid)
	assert.equal(res.id, id)
})
