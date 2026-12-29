import assert from "node:assert/strict"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { it } from "./it.ts"

it("returns multiple documents", async ({ client, docs }) => {
	const res = await client.getAllByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid])
	assert.equal(res.length, 2)
	assert.ok(res.some((item) => item.id === docs.default.id))
	assert.ok(res.some((item) => item.id === docs.default2.id))
})

it("can be limited", async ({ client, docs }) => {
	const res = await client.getAllByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid], {
		limit: 1,
	})
	assert.equal(res.length, 1)
})

it("includes filter", async ({ client, docs }) => {
	await client.getAllByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid])
	const params = new URLSearchParams()
	params.append("q", `[[at(document.type, "${docs.default.type}")]]`)
	params.append(
		"q",
		`[[in(my.${docs.default.type}.uid, ["${docs.default.uid}", "${docs.default2.uid}"])]]`,
	)
	assertLastFetchedContentAPI(client, params)
})

it("uses a default page size", async ({ client, docs }) => {
	await client.getAllByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid])
	assertLastFetchedContentAPI(client, { pageSize: "100" })
})
