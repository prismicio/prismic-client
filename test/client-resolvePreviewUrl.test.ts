import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, docs, getSearches } from "./utils.ts"

test("resolves a preview URL in the browser", async (t) => {
	const client = createTestClient()
	Object.assign(globalThis, {
		location: {
			search: `?documentId=${docs.default.id}&token=abc`,
		},
	})
	t.after(() => Reflect.deleteProperty(globalThis, "location"))
	const res = await client.resolvePreviewURL({ defaultURL: "/failed" })
	assert.equal(res, `/${docs.default.uid}`)
	assert.ok(getSearches(client).some((params) => params.get("ref") === "abc"))
})

test("resolves a preview URL using a server req", async () => {
	const client = createTestClient()
	client.enableAutoPreviewsFromReq({
		query: { documentId: docs.default.id, token: "abc" },
		url: `/preview?documentId=${docs.default.id}&token=abc`,
	})
	const res = await client.resolvePreviewURL({ defaultURL: "/failed" })
	assert.equal(res, `/${docs.default.uid}`)
	assert.ok(getSearches(client).some((params) => params.get("ref") === "abc"))
})

test("resolves a preview URL using a Request", async () => {
	const client = createTestClient()
	const url = `https://example.com/preview?documentId=${docs.default.id}&token=abc`
	client.enableAutoPreviewsFromReq(new Request(url))
	const res = await client.resolvePreviewURL({ defaultURL: "/failed" })
	assert.equal(res, `/${docs.default.uid}`)
	assert.ok(getSearches(client).some((params) => params.get("ref") === "abc"))
})

test("resolves a preview URL using a Request without a URL host", async () => {
	const client = createTestClient()
	// We need to estimate a Request since this is an invalid URL
	client.enableAutoPreviewsFromReq({
		url: `/preview?documentId=${docs.default.id}&token=abc`,
		headers: new Headers(),
	})
	const res = await client.resolvePreviewURL({ defaultURL: "/failed" })
	assert.equal(res, `/${docs.default.uid}`)
	assert.ok(getSearches(client).some((params) => params.get("ref") === "abc"))
})

test("supports an explicit document ID and token", async () => {
	const client = createTestClient()
	const res = await client.resolvePreviewURL({
		documentID: docs.default.id,
		previewToken: "abc",
		defaultURL: "/failed",
	})
	assert.equal(res, `/${docs.default.uid}`)
	assert.ok(getSearches(client).some((params) => params.get("ref") === "abc"))
})

test("prefers an explicit document ID and token", async (t) => {
	const client = createTestClient()
	const args = { documentID: docs.default.id, previewToken: "abc", defaultURL: "/failed" }
	const query = { documentId: docs.default2.id, token: "def" }
	const search = `?${new URLSearchParams(query)}`
	client.enableAutoPreviewsFromReq({ query })
	assert.equal(await client.resolvePreviewURL(args), `/${docs.default.uid}`)
	client.enableAutoPreviewsFromReq(new Request(`https://example.com/preview${search}`))
	assert.equal(await client.resolvePreviewURL(args), `/${docs.default.uid}`)
	Object.assign(globalThis, { location: { search } })
	t.after(() => Reflect.deleteProperty(globalThis, "location"))
	assert.equal(await client.resolvePreviewURL(args), `/${docs.default.uid}`)
	assert.equal(
		getSearches(client).some((params) => params.get("ref") === "def"),
		false,
	)
})

test("resolves a document in any language", async () => {
	const client = createTestClient()
	const res = await client.resolvePreviewURL({
		documentID: docs.french.id,
		previewToken: "abc",
		defaultURL: "/failed",
	})
	assert.equal(res, `/${docs.french.uid}`)
})

test("returns the default URL without both a document ID and token", async () => {
	const client = createTestClient()
	const documentID = docs.default.id
	assert.equal(await client.resolvePreviewURL({ documentID, defaultURL: "/default" }), "/default")
	assert.equal(
		await client.resolvePreviewURL({ previewToken: "abc", defaultURL: "/default" }),
		"/default",
	)
	assert.equal(client.fetchFn.mock.callCount(), 0)
})

test("returns the default URL when the browser is not in a preview session", async (t) => {
	const client = createTestClient()
	Object.assign(globalThis, { location: { search: "" } })
	t.after(() => Reflect.deleteProperty(globalThis, "location"))
	const res = await client.resolvePreviewURL({ defaultURL: "/default" })
	assert.equal(res, "/default")
})

test("returns the default URL when the server req is not in a preview session", async () => {
	const client = createTestClient()
	client.enableAutoPreviewsFromReq({})
	const res = await client.resolvePreviewURL({ defaultURL: "/default" })
	assert.equal(res, "/default")
})

test("returns the default URL when the Request is not in a preview session", async () => {
	const client = createTestClient()
	client.enableAutoPreviewsFromReq(new Request("https://example.com/preview"))
	const res = await client.resolvePreviewURL({ defaultURL: "/default" })
	assert.equal(res, "/default")
})

test("returns the default URL if no preview context is available", async () => {
	const client = createTestClient()
	const res = await client.resolvePreviewURL({ defaultURL: "/default" })
	assert.equal(res, "/default")
})

test("returns the default URL if the previewed document doesn't have a URL", async () => {
	const client = createTestClient()
	client.routes = []
	const res = await client.resolvePreviewURL({
		documentID: docs.default.id,
		previewToken: "abc",
		defaultURL: "/default",
	})
	assert.equal(res, "/default")
})

test("supports link resolver", async () => {
	const client = createTestClient()
	const res = await client.resolvePreviewURL({
		documentID: docs.default.id,
		previewToken: "abc",
		linkResolver: () => "/resolved",
		defaultURL: "/default",
	})
	assert.equal(res, "/resolved")
})
