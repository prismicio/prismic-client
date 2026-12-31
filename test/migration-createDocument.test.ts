import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicMigrationDocument, createMigration } from "@prismicio/client"

import { mockMigrate } from "./utils.ts"

test("returns a migration document", async () => {
	const migration = createMigration()
	const doc = { type: "type", uid: "uid", lang: "lang", data: {} }
	const res = migration.createDocument(doc, "title")
	assert.ok(res instanceof PrismicMigrationDocument)
	assert.equal(res.document, doc)
	assert.equal(res.originalPrismicDocument, undefined)
	assert.equal(res.title, "title")
	assert.deepEqual((await mockMigrate(migration)).documents, [res])
})
