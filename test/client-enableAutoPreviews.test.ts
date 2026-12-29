import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, getSearches, masterRef, queueResponses, response } from "./utils.ts"

test("uses preview ref from browser cookie", async (t) => {
	const client = createTestClient()
	Object.assign(globalThis, { document: { cookie: `io.prismic.preview=foo` } })
	t.after(() => Reflect.deleteProperty(globalThis, "document"))
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([]),
	)
	client.enableAutoPreviews()
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), "foo")
})

test("re-enables after being disabled", async (t) => {
	const client = createTestClient()
	Object.assign(globalThis, { document: { cookie: `io.prismic.preview=foo` } })
	t.after(() => Reflect.deleteProperty(globalThis, "document"))
	client.disableAutoPreviews()
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), masterRef)
	client.enableAutoPreviews()
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([]),
	)
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), "foo")
})
