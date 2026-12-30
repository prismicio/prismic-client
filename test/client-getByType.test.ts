import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, docs } from "./utils.ts"

test("returns matching documents", async () => {
	const client = createTestClient()
	const { type } = docs.default
	const res = await client.getByType(type)
	const ids = res.results.map((doc) => doc.id)
	for (const doc of [docs.default, docs.default2, docs.default3, docs.default4]) {
		assert.ok(ids.includes(doc.id))
	}
	assert.equal(
		res.results.every((doc) => doc.type === type),
		true,
	)
})
