import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, getSearches } from "./utils.ts"

test("returns single document", async () => {
	const client = createTestClient()
	const res = await client.getFirst()
	assert.equal(typeof res.id, "string")
})

test("optimizes page size", async () => {
	const client = createTestClient()
	await client.getFirst()
	assert.equal(getSearches(client).at(-1)?.get("pageSize"), "1")
	assert.equal(getSearches(client).length, 1)
})

test("allows overriding default pageSize param", async () => {
	const client = createTestClient()
	const res = await client.getFirst({ pageSize: 2 })
	assert.equal(typeof res.id, "string")
	assert.equal(getSearches(client).at(-1)?.get("pageSize"), "2")
})

test("does not include filters by default", async () => {
	const client = createTestClient()
	await client.getFirst()
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assert.equal(new URL(url).searchParams.has("q"), false)
})

test("does not change the default page size when given a page", async () => {
	const client = createTestClient()
	await client.getFirst({ page: 1 })
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assert.equal(new URL(url).searchParams.get("page"), "1")
	assert.equal(new URL(url).searchParams.has("pageSize"), false)
})
