import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, getSearches, mockResponses } from "./utils.ts"

test("uses preview ref from browser cookie", async (t) => {
	const client = createTestClient()
	Object.assign(globalThis, { document: { cookie: `io.prismic.preview=foo` } })
	t.after(() => Reflect.deleteProperty(globalThis, "document"))
	mockResponses(client)
	client.enableAutoPreviews()
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), "foo")
})

test("re-enables after being disabled", async (t) => {
	const client = createTestClient()
	Object.assign(globalThis, { document: { cookie: `io.prismic.preview=foo` } })
	t.after(() => Reflect.deleteProperty(globalThis, "document"))
	mockResponses(client)
	client.disableAutoPreviews()
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), "ref")
	client.enableAutoPreviews()
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), "foo")
})

test("reads an encoded preview cookie among other cookies", async (t) => {
	const client = createTestClient()
	const cookie = "foo=bar; io.prismic.preview=https://example.com/?a=b%3Bc; baz=qux"
	Object.assign(globalThis, { document: { cookie } })
	t.after(() => Reflect.deleteProperty(globalThis, "document"))
	mockResponses(client)
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), "https://example.com/?a=b;c")
})
