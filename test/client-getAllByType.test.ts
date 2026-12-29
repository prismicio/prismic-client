import assert from "node:assert/strict"
import { test } from "node:test"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { createTestClient, docs } from "./utils.ts"

test("returns multiple documents", async () => {
	const client = createTestClient()
	const res = await client.getAllByType(docs.default.type)
	assert.ok(res.length > 1)
	assert.ok(res.some((item) => item.id === docs.default.id))
	assert.ok(res.some((item) => item.id === docs.default2.id))
	assert.ok(res.some((item) => item.id === docs.default3.id))
	assert.ok(res.some((item) => item.id === docs.default4.id))
})

test("can be limited", async () => {
	const client = createTestClient()
	const res = await client.getAllByType(docs.default.type, { limit: 1 })
	assert.equal(res.length, 1)
})

test("includes filter", async () => {
	const client = createTestClient()
	await client.getAllByType(docs.default.type)
	assertLastFetchedContentAPI(client, {
		q: `[[at(document.type, "${docs.default.type}")]]`,
	})
})

test("uses a default page size", async () => {
	const client = createTestClient()
	await client.getAllByType(docs.default.type)
	assertLastFetchedContentAPI(client, { pageSize: "100" })
})
