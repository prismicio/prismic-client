import assert from "node:assert/strict"
import { test } from "node:test"

import { createMigration } from "@prismicio/client"

test("returns a document with a matching UID", async () => {
	const migration = createMigration()
	const doc = migration.createDocument(
		{ type: "type", uid: "foo", lang: "lang", data: {} },
		"title",
	)
	const res = migration.getByUID("type", "foo")
	assert.equal(res, doc)
})

test("returns `undefined` if a document is not found", async () => {
	const migration = createMigration()
	const res = migration.getByUID("type", "foo")
	assert.equal(res, undefined)
})
