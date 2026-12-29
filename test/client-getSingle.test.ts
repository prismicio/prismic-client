import assert from "node:assert/strict"
import { test } from "node:test"

import { NotFoundError } from "@prismicio/client"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { createTestClient, docs, queueResponses, response } from "./utils.ts"

test("returns single document", async () => {
	const client = createTestClient()
	const res = await client.getSingle(docs.defaultSingle.type)
	assert.partialDeepStrictEqual(res, { type: docs.defaultSingle.type })
})

test("throws if no document is returned", async () => {
	const client = createTestClient()
	queueResponses(client, fetch, async () => response.search([]))
	await assert.rejects(async () => client.getSingle("invalid"), NotFoundError)
})

test("includes filter", async () => {
	const client = createTestClient()
	await client.getSingle(docs.defaultSingle.type)
	assertLastFetchedContentAPI(client, {
		q: `[[at(document.type, "${docs.defaultSingle.type}")]]`,
	})
})
