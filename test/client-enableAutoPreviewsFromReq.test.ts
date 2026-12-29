import { assertLastFetchedContentAPI } from "./assert.ts"
import { it, queueResponses } from "./it.ts"

it("uses preview ref from server request", async ({ client, response, repository }) => {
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

it("uses preview ref from Request", async ({ client, response, repository }) => {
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

it("falls back to master ref without preview cookie", async ({ client, response, repository }) => {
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
