import assert from "node:assert/strict"

import {
	assertFetchedContentAPI,
	assertFetchedContentAPITimes,
	assertFetchedRepoTimes,
} from "./assert.ts"
import { it } from "./it.ts"

it("resolves a preview URL in the browser", async ({ client, docs, stub }) => {
	stub(globalThis, "location", {
		search: `?documentId=${docs.default.id}&token=abc`,
	})
	const res = await client.resolvePreviewURL({ defaultURL: "/failed" })
	assert.equal(res, `/${docs.default.uid}`)
	assertFetchedContentAPI(client, { ref: "abc" })
})

it("resolves a preview URL using a server req", async ({ client, docs }) => {
	client.enableAutoPreviewsFromReq({
		query: { documentId: docs.default.id, token: "abc" },
		url: `/preview?documentId=${docs.default.id}&token=abc`,
	})
	const res = await client.resolvePreviewURL({ defaultURL: "/failed" })
	assert.equal(res, `/${docs.default.uid}`)
	assertFetchedContentAPI(client, { ref: "abc" })
})

it("resolves a preview URL using a Request", async ({ client, docs }) => {
	const url = `https://example.com/preview?documentId=${docs.default.id}&token=abc`
	client.enableAutoPreviewsFromReq(new Request(url))
	const res = await client.resolvePreviewURL({ defaultURL: "/failed" })
	assert.equal(res, `/${docs.default.uid}`)
	assertFetchedContentAPI(client, { ref: "abc" })
})

it("resolves a preview URL using a Request without a URL host", async ({ client, docs }) => {
	// We need to estimate a Request since this is an invalid URL
	client.enableAutoPreviewsFromReq({
		url: `/preview?documentId=${docs.default.id}&token=abc`,
		headers: new Headers(),
	})
	const res = await client.resolvePreviewURL({ defaultURL: "/failed" })
	assert.equal(res, `/${docs.default.uid}`)
	assertFetchedContentAPI(client, { ref: "abc" })
})

it("supports an explicit document ID and token", async ({ client, docs }) => {
	const res = await client.resolvePreviewURL({
		documentID: docs.default.id,
		previewToken: "abc",
		defaultURL: "/failed",
	})
	assert.equal(res, `/${docs.default.uid}`)
	assertFetchedContentAPI(client, { ref: "abc" })
})

it("returns the default URL when the browser is not in a preview session", async ({
	client,
	stub,
}) => {
	stub(globalThis, "location", { search: "" })
	const res = await client.resolvePreviewURL({ defaultURL: "/default" })
	assert.equal(res, "/default")
})

it("returns the default URL when the server req is not in a preview session", async ({
	client,
}) => {
	client.enableAutoPreviewsFromReq({})
	const res = await client.resolvePreviewURL({ defaultURL: "/default" })
	assert.equal(res, "/default")
})

it("returns the default URL when the Request is not in a preview session", async ({ client }) => {
	client.enableAutoPreviewsFromReq(new Request("https://example.com/preview"))
	const res = await client.resolvePreviewURL({ defaultURL: "/default" })
	assert.equal(res, "/default")
})

it("returns the default URL if no preview context is available", async ({ client }) => {
	const res = await client.resolvePreviewURL({ defaultURL: "/default" })
	assert.equal(res, "/default")
})

it("returns the default URL if the previewed document doesn't have a URL", async ({
	client,
	docs,
}) => {
	client.routes = []
	const res = await client.resolvePreviewURL({
		documentID: docs.default.id,
		previewToken: "abc",
		defaultURL: "/default",
	})
	assert.equal(res, "/default")
})

it("supports link resolver", async ({ client, docs }) => {
	const res = await client.resolvePreviewURL({
		documentID: docs.default.id,
		previewToken: "abc",
		linkResolver: () => "/resolved",
		defaultURL: "/default",
	})
	assert.equal(res, "/resolved")
})

it("shares concurrent equivalent network requests", async ({ client, docs, repository }) => {
	const masterRef = await repository.getMasterRef()
	const url = `https://example.com/preview?documentId=${docs.default.id}&token=${masterRef}`
	client.enableAutoPreviewsFromReq(new Request(url))
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.resolvePreviewURL({ defaultURL: "/default" }),
		client.resolvePreviewURL({ defaultURL: "/default" }),
		client.resolvePreviewURL({
			defaultURL: "/default",
			signal: controller1.signal,
		}),
		client.resolvePreviewURL({
			defaultURL: "/default",
			signal: controller1.signal,
		}),
		client.resolvePreviewURL({
			defaultURL: "/default",
			signal: controller2.signal,
		}),
		client.resolvePreviewURL({
			defaultURL: "/default",
			signal: controller2.signal,
		}),
	])
	await client.resolvePreviewURL({ defaultURL: "/default" })
	assertFetchedRepoTimes(client, 3)
	assertFetchedContentAPITimes(client, 4)
})
