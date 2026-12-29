import assert from "node:assert/strict"

import { NotFoundError } from "@prismicio/client"

import { assertFetchedContentAPITimes, assertLastFetchedContentAPI } from "./assert.ts"
import { it, queueResponses } from "./it.ts"

it("returns single document", async ({ client }) => {
	const res = await client.getFirst()
	assert.equal(typeof res.id, "string")
})

it("optimizes page size", async ({ client }) => {
	await client.getFirst()
	assertLastFetchedContentAPI(client, { pageSize: "1" })
	assertFetchedContentAPITimes(client, 1)
})

it("allows overriding default pageSize param", async ({ client }) => {
	const res = await client.getFirst({ pageSize: 2 })
	assert.equal(typeof res.id, "string")
	assertLastFetchedContentAPI(client, { pageSize: "2" })
})

it("throws if no document is returned", async ({ client, response }) => {
	queueResponses(client, fetch, async () => response.search([]))
	await assert.rejects(async () => client.getFirst(), NotFoundError)
})

it("does not include filters by default", async ({ client }) => {
	await client.getFirst()
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assert.equal(new URL(url).searchParams.has("q"), false)
})
