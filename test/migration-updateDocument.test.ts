import assert from "node:assert/strict"

import { PrismicMigrationDocument } from "@prismicio/client"

import { it } from "./it.ts"

it("returns a migration document", async ({ migration, docs }) => {
	const res = migration.updateDocument(docs.default, "title")
	assert.ok(res instanceof PrismicMigrationDocument)
	assert.equal(res.document, docs.default)
	assert.equal(res.originalPrismicDocument, undefined)
	assert.equal(res.title, "title")
})

it("updates a document", async ({ docs, migration }) => {
	const res = migration.updateDocument(docs.default, "title")
	assert.ok(migration._documents.includes(res))
})
