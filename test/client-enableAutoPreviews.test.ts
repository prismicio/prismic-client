import { test } from "node:test"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { createTestClient, queueResponses, repository, response } from "./utils.ts"

test("uses preview ref from browser cookie", async (t) => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	Object.assign(globalThis, { document: { cookie: `io.prismic.preview=foo` } })
	t.after(() => Reflect.deleteProperty(globalThis, "document"))
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([]),
	)
	client.enableAutoPreviews()
	await client.get()
	assertLastFetchedContentAPI(client, { ref: "foo" })
})

test("re-enables after being disabled", async (t) => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	Object.assign(globalThis, { document: { cookie: `io.prismic.preview=foo` } })
	t.after(() => Reflect.deleteProperty(globalThis, "document"))
	client.disableAutoPreviews()
	await client.get()
	assertLastFetchedContentAPI(client, { ref: masterRef })
	client.enableAutoPreviews()
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([]),
	)
	await client.get()
	assertLastFetchedContentAPI(client, { ref: "foo" })
})
