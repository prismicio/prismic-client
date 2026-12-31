import assert from "node:assert/strict"
import { test } from "node:test"

import { createMigration } from "@prismicio/client"

test("returns a document with a matching UID", () => {
	const migration = createMigration()
	migration.createDocument({ type: "type2", uid: "bar", lang: "lang", data: {} }, "title")
	const doc = migration.createDocument(
		{ type: "type", uid: "foo", lang: "lang", data: {} },
		"title",
	)
	migration.createDocument({ type: "type", uid: "bar", lang: "lang", data: {} }, "title")
	const res = migration.getByUID("type", "foo")
	assert.equal(res, doc)
	assert.equal(migration.getByUID("type2", "foo"), undefined)
})

test("returns `undefined` if a document is not found", () => {
	const migration = createMigration()
	const res = migration.getByUID("type", "foo")
	assert.equal(res, undefined)
})
