import assert from "node:assert/strict"

import { NotFoundError } from "@prismicio/client"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { it, queueResponses } from "./it.ts"

it("returns single document", async ({ client, docs }) => {
	const res = await client.getByUID(docs.default.type, docs.default.uid)
	assert.partialDeepStrictEqual(res, { uid: docs.default.uid })
})

it("throws if no document is returned", async ({ client, docs, response }) => {
	queueResponses(client, fetch, async () => response.search([]))
	await assert.rejects(async () => client.getByUID(docs.default.type, "invalid"), NotFoundError)
})

it("includes filter", async ({ client, docs }) => {
	await client.getByUID(docs.default.type, docs.default.uid)
	const params = new URLSearchParams()
	params.append("q", `[[at(document.type, "${docs.default.type}")]]`)
	params.append("q", `[[at(my.${docs.default.type}.uid, "${docs.default.uid}")]]`)
	assertLastFetchedContentAPI(client, params)
})
