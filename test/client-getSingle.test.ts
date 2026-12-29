import assert from "node:assert/strict"

import { NotFoundError } from "@prismicio/client"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { it, queueResponses } from "./it.ts"

it("returns single document", async ({ client, docs }) => {
	const res = await client.getSingle(docs.defaultSingle.type)
	assert.partialDeepStrictEqual(res, { type: docs.defaultSingle.type })
})

it("throws if no document is returned", async ({ client, response }) => {
	queueResponses(client, fetch, async () => response.search([]))
	await assert.rejects(async () => client.getSingle("invalid"), NotFoundError)
})

it("includes filter", async ({ client, docs }) => {
	await client.getSingle(docs.defaultSingle.type)
	assertLastFetchedContentAPI(client, {
		q: `[[at(document.type, "${docs.defaultSingle.type}")]]`,
	})
})
