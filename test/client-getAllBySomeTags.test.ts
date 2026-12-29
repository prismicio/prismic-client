import assert from "node:assert/strict"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { it } from "./it.ts"

it("returns multiple documents", async ({ client, docs }) => {
	const res = await client.getAllBySomeTags([docs.default.tags[0], docs.default2.tags[0]])
	assert.equal(res.length, 4)
	assert.ok(res.some((item) => item.id === docs.default.id))
	assert.ok(res.some((item) => item.id === docs.default2.id))
	assert.ok(res.some((item) => item.id === docs.default3.id))
	assert.ok(res.some((item) => item.id === docs.default4.id))
})

it("can be limited", async ({ client, docs }) => {
	const res = await client.getAllBySomeTags([docs.default.tags[0], docs.default2.tags[0]], {
		limit: 1,
	})
	assert.equal(res.length, 1)
})

it("includes filter", async ({ client, docs }) => {
	await client.getAllBySomeTags([docs.default.tags[0], docs.default2.tags[0]])
	assertLastFetchedContentAPI(client, {
		q: `[[any(document.tags, ["${docs.default.tags[0]}", "${docs.default2.tags[0]}"])]]`,
	})
})

it("uses a default page size", async ({ client, docs }) => {
	await client.getAllBySomeTags([docs.default.tags[0], docs.default2.tags[0]])
	assertLastFetchedContentAPI(client, { pageSize: "100" })
})
