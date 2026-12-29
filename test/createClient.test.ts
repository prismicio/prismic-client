import assert from "node:assert/strict"
import { mock } from "node:test"

import { Client, PrismicError, createClient } from "@prismicio/client"

import { assertLastFetchedContentAPI, warned } from "./assert.ts"
import { it, mockFetch } from "./it.ts"

it("returns a Client", () => {
	const client = createClient("example")
	assert.ok(client instanceof Client)
})

it("accepts a repository name", () => {
	const client = createClient("example")
	assert.equal(client.repositoryName, "example")
	assert.equal(client.documentAPIEndpoint, "https://example.cdn.prismic.io/api/v2")
})

it("accepts an endpoint", () => {
	const client = createClient("https://example.cdn.prismic.io/api/v2")
	assert.equal(client.repositoryName, "example")
	assert.equal(client.documentAPIEndpoint, "https://example.cdn.prismic.io/api/v2")
})

it("accepts a host", () => {
	const client = createClient("example", { host: "eu.prismic.io" })
	assert.equal(client.host, "eu.prismic.io")
	assert.equal(client.documentAPIEndpoint, "https://example.cdn.eu.prismic.io/api/v2")
})

it("accepts any Prismic host", () => {
	const client = createClient("example", { host: "marketing-tools-wroom.com" })
	assert.equal(client.documentAPIEndpoint, "https://example.cdn.marketing-tools-wroom.com/api/v2")
})

it("throws when given an invalid host", () => {
	const fn = () => createClient("example", { host: "https://wroom.io" })
	assert.throws(fn, PrismicError)
	assert.throws(fn, /invalid prismic host/i)
	assert.throws(
		() =>
			createClient("example", {
				host: "wroom.io/",
				documentAPIEndpoint: "https://example.com/proxy",
			}),
		/invalid prismic host/i,
	)
})

it("uses prismic.io as the default host", () => {
	const client = createClient("example")
	assert.equal(client.host, "prismic.io")
})

it("uses http for .test and localhost hosts", () => {
	assert.equal(
		createClient("example", { host: "wroom.test" }).documentAPIEndpoint,
		"http://example.cdn.wroom.test/api/v2",
	)
	assert.equal(
		createClient("example", { host: "localhost:8080" }).documentAPIEndpoint,
		"http://example.cdn.localhost:8080/api/v2",
	)
})

it("moves the Document API endpoint when the host changes", () => {
	const client = createClient("example")
	client.host = "wroom.io"
	assert.equal(client.documentAPIEndpoint, "https://example.cdn.wroom.io/api/v2")
})

it("keeps a documentAPIEndpoint override when the host changes", () => {
	const client = createClient("example", { documentAPIEndpoint: "https://example.com/proxy" })
	client.host = "eu.prismic.io"
	assert.equal(client.documentAPIEndpoint, "https://example.com/proxy")
})

it("does not infer the host from an endpoint", () => {
	const client = createClient("example", {
		documentAPIEndpoint: "https://example.cdn.eu.prismic.io/api/v2",
	})
	assert.equal(client.host, "prismic.io")
	assert.equal(client.documentAPIEndpoint, "https://example.cdn.eu.prismic.io/api/v2")
	assert.equal(createClient("https://example.cdn.eu.prismic.io/api/v2").host, "prismic.io")
})

it("warns in development when given an endpoint", ({ stub, warn }) => {
	stub(process.env, "NODE_ENV", "development")
	createClient("https://example.cdn.eu.prismic.io/api/v2")
	assert.ok(warned(warn, /deprecated.*createClient\("example"\)/i))
})

it("throws when given an invalid repository name", () => {
	const fn = () => createClient("invalid name")
	assert.throws(fn, PrismicError)
	assert.throws(fn, /invalid prismic repository name/i)
	assert.throws(() => createClient(""), /invalid prismic repository name/i)
})

it("throws when given an invalid endpoint", () => {
	const fn = () => createClient("https://invalid url.cdn.prismic.io/api/v2")
	assert.throws(fn, PrismicError)
	assert.throws(fn, /invalid prismic repository name/i)
})

it("throws in development when given an incompatible endpoint", ({ stub }) => {
	stub(process.env, "NODE_ENV", "development")
	const invalid = () => createClient("https://example.cdn.prismic.io/api/v1")
	assert.throws(invalid, PrismicError)
	assert.throws(invalid, /only supports prismic rest api v2/i)
	assert.doesNotThrow(() => createClient("https://example.com/custom"))
})

it("warns in development when given a non-CDN endpoint", ({ stub, warn }) => {
	stub(process.env, "NODE_ENV", "development")
	createClient("https://example.prismic.io/api/v2")
	assert.ok(warned(warn, /endpoint-must-use-cdn/i))
	warn.mock.resetCalls()
	createClient("https://example.com/custom")
	assert.equal(warned(warn, /endpoint-must-use-cdn/i), false)
	createClient("https://example.cdn.prismic.io/api/v2")
	assert.equal(warned(warn, /endpoint-must-use-cdn/i), false)
	createClient("https://example.cdn.eu.prismic.io/api/v2")
	createClient("https://example.cdn.wroom.io/api/v2")
	assert.equal(warned(warn, /endpoint-must-use-cdn/i), false)
	createClient("https://example.wroom.io/api/v2")
	assert.ok(warned(warn, /endpoint-must-use-cdn/i))
})

it("warns in development when endpoint and documentAPIEndpoint option don't match", ({
	stub,
	warn,
}) => {
	stub(process.env, "NODE_ENV", "development")
	createClient("https://foo.cdn.prismic.io/api/v2", {
		documentAPIEndpoint: "https://bar.prismic.io/api/v2",
	})
	assert.ok(warned(warn, /prefer-repository-name/i))
})

it("warns in development when a repository name cannot be inferred from an endpoint", ({
	stub,
	warn,
}) => {
	stub(process.env, "NODE_ENV", "development")
	createClient("https://example.com/custom")
	assert.ok(warned(warn, /prefer-repository-name/i))
})

it("uses global fetch by default", async ({ stub }) => {
	stub(
		globalThis,
		"fetch",
		mock.fn(async () => "foo"),
	)
	const client = createClient("example")
	const res = await client.fetchFn("https://example.com")
	assert.equal(res, "foo")
})

it("throws if fetch is unavailable", ({ stub }) => {
	stub(globalThis, "fetch", undefined)
	const invalid = () => createClient("example")
	assert.throws(invalid, PrismicError)
	assert.throws(invalid, /fetch implementation was not provided/i)
})

it("accepts a custom fetch", async () => {
	const fetch = mock.fn(async () => new Response())
	const client = createClient("example", { fetch })
	assert.equal(client.fetchFn, fetch)
})

it("throws if given fetch is not a function", ({ stub }) => {
	stub(globalThis, "fetch", undefined)
	const invalid = () =>
		// @ts-expect-error - Intentional wrong type
		createClient("example", { fetch: "invalid" })
	assert.throws(invalid, PrismicError)
	assert.throws(invalid, /fetch must be a function/i)
})

it("supports routes", async ({ endpoint, docs }) => {
	const client = mockFetch(
		createClient(endpoint, {
			routes: [{ type: docs.default.type, path: "/:uid" }],
		}),
	)
	await client.get()
	assertLastFetchedContentAPI(client, {
		routes: `[{"type":"${docs.default.type}","path":"/:uid"}]`,
	})
})
