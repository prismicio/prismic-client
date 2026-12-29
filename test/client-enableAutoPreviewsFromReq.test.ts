import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, getSearches, masterRef, queueResponses, response } from "./utils.ts"

test("uses preview ref from server request", async () => {
	const client = createTestClient()
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([]),
	)
	client.enableAutoPreviewsFromReq({
		headers: { cookie: `io.prismic.preview=foo` },
	})
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), "foo")
})

test("uses preview ref from Request", async () => {
	const client = createTestClient()
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([]),
	)
	client.enableAutoPreviewsFromReq(
		new Request("https://example.com/preview", {
			headers: { cookie: "io.prismic.preview=foo" },
		}),
	)
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), "foo")
})

test("falls back to master ref without preview cookie", async () => {
	const client = createTestClient()
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([]),
	)
	client.enableAutoPreviewsFromReq({ headers: { cookie: "" } })
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), masterRef)
})
