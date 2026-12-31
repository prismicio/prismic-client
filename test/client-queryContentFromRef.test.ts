import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, getSearches, masterRef } from "./utils.ts"

test("supports string ref", async () => {
	const client = createTestClient()
	client.queryContentFromRef("ref")
	await client.get()
	assert.ok(getSearches(client).some((params) => params.get("ref") === "ref"))
})

test("supports thunk ref", async () => {
	const client = createTestClient()
	client.queryContentFromRef(() => "ref")
	await client.get()
	assert.ok(getSearches(client).some((params) => params.get("ref") === "ref"))
})

test("supports async thunk ref", async () => {
	const client = createTestClient()
	client.queryContentFromRef(async () => "ref")
	await client.get()
	assert.ok(getSearches(client).some((params) => params.get("ref") === "ref"))
})

test("uses master ref if thunk returns non-string", async () => {
	const client = createTestClient()
	client.queryContentFromRef(async () => undefined)
	await client.get()
	assert.equal(getSearches(client).length, 1)
	assert.equal(getSearches(client).at(-1)?.get("ref"), masterRef)
})
