import assert from "node:assert/strict"
import { test } from "node:test"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { createTestClient, docs } from "./utils.ts"

test("returns multiple documents", async () => {
	const client = createTestClient()
	const res = await client.getAllByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid])
	assert.equal(res.length, 2)
	assert.ok(res.some((item) => item.id === docs.default.id))
	assert.ok(res.some((item) => item.id === docs.default2.id))
})

test("can be limited", async () => {
	const client = createTestClient()
	const res = await client.getAllByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid], {
		limit: 1,
	})
	assert.equal(res.length, 1)
})

test("includes filter", async () => {
	const client = createTestClient()
	await client.getAllByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid])
	const params = new URLSearchParams()
	params.append("q", `[[at(document.type, "${docs.default.type}")]]`)
	params.append(
		"q",
		`[[in(my.${docs.default.type}.uid, ["${docs.default.uid}", "${docs.default2.uid}"])]]`,
	)
	assertLastFetchedContentAPI(client, params)
})

test("uses a default page size", async () => {
	const client = createTestClient()
	await client.getAllByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid])
	assertLastFetchedContentAPI(client, { pageSize: "100" })
})
