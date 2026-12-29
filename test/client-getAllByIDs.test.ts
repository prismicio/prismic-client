import assert from "node:assert/strict"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { it } from "./it.ts"

it("returns multiple documents", async ({ client, docs }) => {
	const res = await client.getAllByIDs([docs.default.id, docs.default2.id])
	assert.equal(res.length, 2)
	assert.ok(res.some((item) => item.id === docs.default.id))
	assert.ok(res.some((item) => item.id === docs.default2.id))
})

it("can be limited", async ({ client, docs }) => {
	const res = await client.getAllByIDs([docs.default.id, docs.default2.id], {
		limit: 1,
	})
	assert.equal(res.length, 1)
})

it("includes filter", async ({ client, docs }) => {
	await client.getAllByIDs([docs.default.id, docs.default2.id])
	assertLastFetchedContentAPI(client, {
		q: `[[in(document.id, ["${docs.default.id}", "${docs.default2.id}"])]]`,
	})
})

it("uses a default page size", async ({ client, docs }) => {
	await client.getAllByIDs([docs.default.id, docs.default2.id])
	assertLastFetchedContentAPI(client, { pageSize: "100" })
})
