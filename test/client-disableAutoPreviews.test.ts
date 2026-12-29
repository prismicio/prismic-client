import { assertNotFetchedContentAPI } from "./assert.ts"
import { it } from "./it.ts"

it("ignores browser preview cookie when disabled", async ({ client, stub }) => {
	stub(globalThis, "document", { cookie: `io.prismic.preview=foo` })
	client.disableAutoPreviews()
	await client.get()
	assertNotFetchedContentAPI(client, { ref: "foo" })
})

it("ignores server request preview cookie when disabled", async ({ client }) => {
	client.enableAutoPreviewsFromReq({
		headers: { cookie: `io.prismic.preview=foo` },
	})
	client.disableAutoPreviews()
	await client.get()
	assertNotFetchedContentAPI(client, { ref: "foo" })
})

it("ignores Request preview cookie when disabled", async ({ client }) => {
	client.enableAutoPreviewsFromReq(
		new Request("https://example.com/preview", {
			headers: { cookie: `io.prismic.preview=foo` },
		}),
	)
	client.disableAutoPreviews()
	await client.get()
	assertNotFetchedContentAPI(client, { ref: "foo" })
})
