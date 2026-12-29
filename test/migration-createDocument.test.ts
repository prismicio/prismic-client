import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicMigrationDocument, createMigration } from "@prismicio/client"

test("returns a migration document", async () => {
	const migration = createMigration()
	const doc = { type: "type", uid: "uid", lang: "lang", data: {} }
	const res = migration.createDocument(doc, "title")
	assert.ok(res instanceof PrismicMigrationDocument)
	assert.equal(res.document, doc)
	assert.equal(res.originalPrismicDocument, undefined)
	assert.equal(res.title, "title")
})

test("creates a document", async () => {
	const migration = createMigration()
	const res = migration.createDocument(
		{ type: "type", uid: "uid", lang: "lang", data: {} },
		"title",
	)
	assert.ok(migration._documents.includes(res))
})
