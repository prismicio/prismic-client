import assert from "node:assert/strict"

import { PrismicMigrationDocument } from "@prismicio/client"

import { it } from "./it.ts"

it("returns a migration document", async ({ migration }) => {
	const doc = { type: "type", uid: "uid", lang: "lang", data: {} }
	const res = migration.createDocument(doc, "title")
	assert.ok(res instanceof PrismicMigrationDocument)
	assert.equal(res.document, doc)
	assert.equal(res.originalPrismicDocument, undefined)
	assert.equal(res.title, "title")
})

it("creates a document", async ({ migration }) => {
	const res = migration.createDocument(
		{ type: "type", uid: "uid", lang: "lang", data: {} },
		"title",
	)
	assert.ok(migration._documents.includes(res))
})
