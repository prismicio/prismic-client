import assert from "node:assert/strict"

import { NotFoundError } from "@prismicio/client"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { it, queueResponses } from "./it.ts"

it("returns single document", async ({ client, docs }) => {
	const res = await client.getByID(docs.default.id)
	assert.partialDeepStrictEqual(res, { id: docs.default.id })
})

it("throws if no document is returned", async ({ client, response }) => {
	queueResponses(client, fetch, async () => response.search([]))
	await assert.rejects(async () => client.getByID("invalid"), NotFoundError)
})

it("includes filter", async ({ client, docs }) => {
	await client.getByID(docs.default.id)
	assertLastFetchedContentAPI(client, {
		q: `[[at(document.id, "${docs.default.id}")]]`,
	})
})
