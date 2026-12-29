import assert from "node:assert/strict"

import { it } from "./it.ts"

it("returns a document with a matching UID", async ({ migration }) => {
	const doc = migration.createDocument(
		{ type: "type", uid: "foo", lang: "lang", data: {} },
		"title",
	)
	const res = migration.getByUID("type", "foo")
	assert.equal(res, doc)
})

it("returns `undefined` if a document is not found", async ({ migration }) => {
	const res = migration.getByUID("type", "foo")
	assert.equal(res, undefined)
})
