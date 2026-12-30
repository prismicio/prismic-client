import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, getSearches, mockResponses } from "./utils.ts"

test("ignores browser preview cookie when disabled", async (t) => {
	const client = createTestClient()
	Object.assign(globalThis, { document: { cookie: `io.prismic.preview=foo` } })
	t.after(() => Reflect.deleteProperty(globalThis, "document"))
	client.disableAutoPreviews()
	await client.get()
	assert.equal(
		getSearches(client).some((params) => params.get("ref") === "foo"),
		false,
	)
})

test("ignores Request preview cookie when disabled", async () => {
	const client = createTestClient()
	client.enableAutoPreviewsFromReq(
		new Request("https://example.com/preview", {
			headers: { cookie: `io.prismic.preview=foo` },
		}),
	)
	client.disableAutoPreviews()
	await client.get()
	assert.equal(
		getSearches(client).some((params) => params.get("ref") === "foo"),
		false,
	)
})

test("forgets the server request when disabled", async () => {
	const client = createTestClient()
	mockResponses(client)
	client.enableAutoPreviewsFromReq({ headers: { cookie: "io.prismic.preview=foo" } })
	client.disableAutoPreviews()
	client.enableAutoPreviews()
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), "ref")
})

test("uses the configured ref when disabled", async () => {
	const client = createTestClient()
	mockResponses(client)
	client.queryContentFromRef("bar")
	client.enableAutoPreviewsFromReq({ headers: { cookie: "io.prismic.preview=foo" } })
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), "foo")
	client.disableAutoPreviews()
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), "bar")
})
