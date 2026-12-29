import assert from "node:assert/strict"
import { test } from "node:test"

import { NotFoundError } from "@prismicio/client"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { createTestClient, docs, queueResponses, response } from "./utils.ts"

test("returns single document", async () => {
	const client = createTestClient()
	const res = await client.getByID(docs.default.id)
	assert.partialDeepStrictEqual(res, { id: docs.default.id })
})

test("throws if no document is returned", async () => {
	const client = createTestClient()
	queueResponses(client, fetch, async () => response.search([]))
	await assert.rejects(async () => client.getByID("invalid"), NotFoundError)
})

test("includes filter", async () => {
	const client = createTestClient()
	await client.getByID(docs.default.id)
	assertLastFetchedContentAPI(client, {
		q: `[[at(document.id, "${docs.default.id}")]]`,
	})
})
