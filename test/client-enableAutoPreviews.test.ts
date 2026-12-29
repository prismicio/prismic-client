import { assertLastFetchedContentAPI } from "./assert.ts"
import { it, queueResponses } from "./it.ts"

it("uses preview ref from browser cookie", async ({ client, response, stub, repository }) => {
	const masterRef = await repository.getMasterRef()
	stub(globalThis, "document", { cookie: `io.prismic.preview=foo` })
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([]),
	)
	client.enableAutoPreviews()
	await client.get()
	assertLastFetchedContentAPI(client, { ref: "foo" })
})

it("re-enables after being disabled", async ({ client, response, stub, repository }) => {
	const masterRef = await repository.getMasterRef()
	stub(globalThis, "document", { cookie: `io.prismic.preview=foo` })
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
