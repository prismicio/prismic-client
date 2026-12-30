import { it, mockResponses } from "./it"

it("uses preview ref from server request", async ({ expect, client }) => {
	mockResponses(client, {})
	client.enableAutoPreviewsFromReq({
		headers: { cookie: `io.prismic.preview=foo` },
	})
	await client.get()
	expect(client).toHaveLastFetchedContentAPI({ ref: "foo" })
})

it("uses preview ref from Request", async ({ expect, client }) => {
	mockResponses(client, {})
	client.enableAutoPreviewsFromReq(
		new Request("https://example.com/preview", {
			headers: { cookie: "io.prismic.preview=foo" },
		}),
	)
	await client.get()
	expect(client).toHaveLastFetchedContentAPI({ ref: "foo" })
})

it("falls back to master ref without preview cookie", async ({ expect, client }) => {
	mockResponses(client, {})
	client.enableAutoPreviewsFromReq({ headers: { cookie: "" } })
	await client.get()
	expect(client).toHaveLastFetchedContentAPI({ ref: "ref" })
})

it("re-enables after being disabled", async ({ expect, client }) => {
	mockResponses(client, {})
	client.disableAutoPreviews()
	client.enableAutoPreviewsFromReq({ headers: { cookie: "io.prismic.preview=foo" } })
	await client.get()
	expect(client).toHaveLastFetchedContentAPI({ ref: "foo" })
})
