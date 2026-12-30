import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, docs } from "./utils.ts"

test("returns the matching document", async () => {
	const client = createTestClient()
	const { id, type } = docs.defaultSingle
	const res = await client.getSingle(type)
	assert.equal(res.id, id)
})
