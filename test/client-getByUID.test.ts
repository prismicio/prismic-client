import assert from "node:assert/strict"
import { test } from "node:test"

import { NotFoundError } from "@prismicio/client"

import { createTestClient, docs, getSearches, queueResponses, response } from "./utils.ts"

test("returns single document", async () => {
	const client = createTestClient()
	const res = await client.getByUID(docs.default.type, docs.default.uid)
	assert.partialDeepStrictEqual(res, { uid: docs.default.uid })
})

test("throws if no document is returned", async () => {
	const client = createTestClient()
	queueResponses(client, fetch, async () => response.search([]))
	await assert.rejects(async () => client.getByUID(docs.default.type, "invalid"), NotFoundError)
})

test("includes filter", async () => {
	const client = createTestClient()
	await client.getByUID(docs.default.type, docs.default.uid)
	assert.deepEqual(getSearches(client).at(-1)?.getAll("q"), [
		`[[at(document.type, "${docs.default.type}")]]`,
		`[[at(my.${docs.default.type}.uid, "${docs.default.uid}")]]`,
	])
})
