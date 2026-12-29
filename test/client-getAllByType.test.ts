import assert from "node:assert/strict"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { it } from "./it.ts"

it("returns multiple documents", async ({ client, docs }) => {
	const res = await client.getAllByType(docs.default.type)
	assert.ok(res.length > 1)
	assert.ok(res.some((item) => item.id === docs.default.id))
	assert.ok(res.some((item) => item.id === docs.default2.id))
	assert.ok(res.some((item) => item.id === docs.default3.id))
	assert.ok(res.some((item) => item.id === docs.default4.id))
})

it("can be limited", async ({ client, docs }) => {
	const res = await client.getAllByType(docs.default.type, { limit: 1 })
	assert.equal(res.length, 1)
})

it("includes filter", async ({ client, docs }) => {
	await client.getAllByType(docs.default.type)
	assertLastFetchedContentAPI(client, {
		q: `[[at(document.type, "${docs.default.type}")]]`,
	})
})

it("uses a default page size", async ({ client, docs }) => {
	await client.getAllByType(docs.default.type)
	assertLastFetchedContentAPI(client, { pageSize: "100" })
})
