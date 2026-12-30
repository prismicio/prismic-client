import { vi } from "vitest"

import { it, mockResponses } from "./it"

it("uses preview ref from browser cookie", async ({ expect, client }) => {
	vi.stubGlobal("document", { cookie: `io.prismic.preview=foo` })
	mockResponses(client, {})
	client.enableAutoPreviews()
	await client.get()
	expect(client).toHaveLastFetchedContentAPI({ ref: "foo" })
	vi.unstubAllGlobals()
})

it("re-enables after being disabled", async ({ expect, client }) => {
	vi.stubGlobal("document", { cookie: `io.prismic.preview=foo` })
	mockResponses(client, {})
	client.disableAutoPreviews()
	await client.get()
	expect(client).toHaveLastFetchedContentAPI({ ref: "ref" })
	client.enableAutoPreviews()
	await client.get()
	expect(client).toHaveLastFetchedContentAPI({ ref: "foo" })
	vi.unstubAllGlobals()
})

it("reads an encoded preview cookie among other cookies", async ({ expect, client }) => {
	const cookie = "foo=bar; io.prismic.preview=https://example.com/?a=b%3Bc; baz=qux"
	vi.stubGlobal("document", { cookie })
	mockResponses(client, {})
	await client.get()
	expect(client).toHaveLastFetchedContentAPI({ ref: "https://example.com/?a=b;c" })
	vi.unstubAllGlobals()
})
