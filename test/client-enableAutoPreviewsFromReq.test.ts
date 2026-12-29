import { test } from "node:test"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { createTestClient, queueResponses, repository, response } from "./utils.ts"

test("uses preview ref from server request", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([]),
	)
	client.enableAutoPreviewsFromReq({
		headers: { cookie: `io.prismic.preview=foo` },
	})
	await client.get()
	assertLastFetchedContentAPI(client, { ref: "foo" })
})

test("uses preview ref from Request", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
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
	assertLastFetchedContentAPI(client, { ref: "foo" })
})

test("falls back to master ref without preview cookie", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([]),
	)
	client.enableAutoPreviewsFromReq({ headers: { cookie: "" } })
	await client.get()
	assertLastFetchedContentAPI(client, { ref: masterRef })
})
