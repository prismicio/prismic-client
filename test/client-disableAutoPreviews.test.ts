import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, getSearches } from "./utils.ts"

test("ignores browser preview cookie when disabled", async (t) => {
	const client = createTestClient()
	Object.assign(globalThis, { document: { cookie: `io.prismic.preview=foo` } })
	t.after(() => Reflect.deleteProperty(globalThis, "document"))
	client.disableAutoPreviews()
	await client.get()
	assert.ok(!getSearches(client).some((params) => params.get("ref") === "foo"))
})

test("ignores server request preview cookie when disabled", async () => {
	const client = createTestClient()
	client.enableAutoPreviewsFromReq({
		headers: { cookie: `io.prismic.preview=foo` },
	})
	client.disableAutoPreviews()
	await client.get()
	assert.ok(!getSearches(client).some((params) => params.get("ref") === "foo"))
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
	assert.ok(!getSearches(client).some((params) => params.get("ref") === "foo"))
})
