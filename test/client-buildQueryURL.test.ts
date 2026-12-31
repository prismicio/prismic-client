import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, endpoint, masterRef } from "./utils.ts"

test("returns a content api url", async () => {
	const client = createTestClient()
	const res = new URL(await client.buildQueryURL())
	assert.equal(res.origin, new URL(endpoint).origin)
	assert.equal(res.pathname, new URL("documents/search", endpoint).pathname)
})

test("includes master ref", async () => {
	const client = createTestClient()
	const res = await client.buildQueryURL()
	assert.equal(new URL(res).searchParams.get("ref"), masterRef)
})

test("supports params", async () => {
	const client = createTestClient()
	const res = await client.buildQueryURL({ lang: "fr-fr", page: 2 })
	assert.equal(new URL(res).searchParams.get("lang"), "fr-fr")
	assert.equal(new URL(res).searchParams.get("page"), "2")
})

test("supports default params", async () => {
	const client = createTestClient()
	client.defaultParams = { lang: "fr-fr" }
	const res = await client.buildQueryURL({ page: 2 })
	assert.equal(new URL(res).searchParams.get("lang"), "fr-fr")
	assert.equal(new URL(res).searchParams.get("page"), "2")
})
