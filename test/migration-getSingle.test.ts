import assert from "node:assert/strict"

import { it } from "./it.ts"

it("returns a document of a given singleton type", async ({ migration }) => {
	const doc = migration.createDocument({ type: "foo", lang: "lang", data: {} }, "title")
	const res = migration.getSingle("foo")
	assert.equal(res, doc)
})

it("returns `undefined` if a document is not found", async ({ migration }) => {
	const res = migration.getSingle("foo")
	assert.equal(res, undefined)
})
