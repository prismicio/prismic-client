import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicMigrationDocument, createMigration } from "@prismicio/client"

import { docs, mockMigrate } from "./utils.ts"

test("returns a migration document", async () => {
	const migration = createMigration()
	const res = migration.updateDocument(docs.default, "title")
	assert.ok(res instanceof PrismicMigrationDocument)
	assert.equal(res.document, docs.default)
	assert.equal(res.originalPrismicDocument, undefined)
	assert.equal(res.title, "title")
	assert.deepEqual((await mockMigrate(migration)).documents, [res])
})
