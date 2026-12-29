import assert from "node:assert/strict"
import { test } from "node:test"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { createTestClient, docs } from "./utils.ts"

test("returns multiple documents", async () => {
	const client = createTestClient()
	const res = await client.getAllBySomeTags([docs.default.tags[0], docs.default2.tags[0]])
	assert.equal(res.length, 4)
	assert.ok(res.some((item) => item.id === docs.default.id))
	assert.ok(res.some((item) => item.id === docs.default2.id))
	assert.ok(res.some((item) => item.id === docs.default3.id))
	assert.ok(res.some((item) => item.id === docs.default4.id))
})

test("can be limited", async () => {
	const client = createTestClient()
	const res = await client.getAllBySomeTags([docs.default.tags[0], docs.default2.tags[0]], {
		limit: 1,
	})
	assert.equal(res.length, 1)
})

test("includes filter", async () => {
	const client = createTestClient()
	await client.getAllBySomeTags([docs.default.tags[0], docs.default2.tags[0]])
	assertLastFetchedContentAPI(client, {
		q: `[[any(document.tags, ["${docs.default.tags[0]}", "${docs.default2.tags[0]}"])]]`,
	})
})

test("uses a default page size", async () => {
	const client = createTestClient()
	await client.getAllBySomeTags([docs.default.tags[0], docs.default2.tags[0]])
	assertLastFetchedContentAPI(client, { pageSize: "100" })
})
