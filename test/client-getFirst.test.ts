import assert from "node:assert/strict"
import { test } from "node:test"

import { NotFoundError } from "@prismicio/client"

import { assertFetchedContentAPITimes, assertLastFetchedContentAPI } from "./assert.ts"
import { createTestClient, queueResponses, response } from "./utils.ts"

test("returns single document", async () => {
	const client = createTestClient()
	const res = await client.getFirst()
	assert.equal(typeof res.id, "string")
})

test("optimizes page size", async () => {
	const client = createTestClient()
	await client.getFirst()
	assertLastFetchedContentAPI(client, { pageSize: "1" })
	assertFetchedContentAPITimes(client, 1)
})

test("allows overriding default pageSize param", async () => {
	const client = createTestClient()
	const res = await client.getFirst({ pageSize: 2 })
	assert.equal(typeof res.id, "string")
	assertLastFetchedContentAPI(client, { pageSize: "2" })
})

test("throws if no document is returned", async () => {
	const client = createTestClient()
	queueResponses(client, fetch, async () => response.search([]))
	await assert.rejects(async () => client.getFirst(), NotFoundError)
})

test("does not include filters by default", async () => {
	const client = createTestClient()
	await client.getFirst()
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assert.equal(new URL(url).searchParams.has("q"), false)
})
