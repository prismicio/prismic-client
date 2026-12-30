import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, docs } from "./utils.ts"

test("returns the matching document", async () => {
	const client = createTestClient()
	const { id } = docs.default
	const res = await client.getByID(id)
	assert.equal(res.id, id)
})
