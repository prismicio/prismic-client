import assert from "node:assert/strict"
import { test } from "node:test"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { createTestClient, docs } from "./utils.ts"

test("returns multiple documents", async () => {
	const client = createTestClient()
	const res = await client.getAllByIDs([docs.default.id, docs.default2.id])
	assert.equal(res.length, 2)
	assert.ok(res.some((item) => item.id === docs.default.id))
	assert.ok(res.some((item) => item.id === docs.default2.id))
})

test("can be limited", async () => {
	const client = createTestClient()
	const res = await client.getAllByIDs([docs.default.id, docs.default2.id], {
		limit: 1,
	})
	assert.equal(res.length, 1)
})

test("includes filter", async () => {
	const client = createTestClient()
	await client.getAllByIDs([docs.default.id, docs.default2.id])
	assertLastFetchedContentAPI(client, {
		q: `[[in(document.id, ["${docs.default.id}", "${docs.default2.id}"])]]`,
	})
})

test("uses a default page size", async () => {
	const client = createTestClient()
	await client.getAllByIDs([docs.default.id, docs.default2.id])
	assertLastFetchedContentAPI(client, { pageSize: "100" })
})
