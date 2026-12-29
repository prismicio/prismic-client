import assert from "node:assert/strict"
import process from "node:process"
import type { Mock } from "node:test"
import { mock, test } from "node:test"

import { Client, PrismicError, createClient } from "@prismicio/client"

import { docs, endpoint, getSearches, mockFetch } from "./utils.ts"

test("returns a Client", () => {
	const client = createClient("example")
	assert.ok(client instanceof Client)
})

test("accepts a repository name", () => {
	const client = createClient("example")
	assert.equal(client.repositoryName, "example")
	assert.equal(client.documentAPIEndpoint, "https://example.cdn.prismic.io/api/v2")
})

test("accepts an endpoint", () => {
	const client = createClient("https://example.cdn.prismic.io/api/v2")
	assert.equal(client.repositoryName, "example")
	assert.equal(client.documentAPIEndpoint, "https://example.cdn.prismic.io/api/v2")
})

test("accepts a host", () => {
	const client = createClient("example", { host: "eu.prismic.io" })
	assert.equal(client.host, "eu.prismic.io")
	assert.equal(client.documentAPIEndpoint, "https://example.cdn.eu.prismic.io/api/v2")
})

test("accepts any Prismic host", () => {
	const client = createClient("example", { host: "marketing-tools-wroom.com" })
	assert.equal(client.documentAPIEndpoint, "https://example.cdn.marketing-tools-wroom.com/api/v2")
})

test("throws when given an invalid host", () => {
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

test("uses prismic.io as the default host", () => {
	const client = createClient("example")
	assert.equal(client.host, "prismic.io")
})

test("uses http for .test and localhost hosts", () => {
	assert.equal(
		createClient("example", { host: "wroom.test" }).documentAPIEndpoint,
		"http://example.cdn.wroom.test/api/v2",
	)
	assert.equal(
		createClient("example", { host: "localhost:8080" }).documentAPIEndpoint,
		"http://example.cdn.localhost:8080/api/v2",
	)
})

test("moves the Document API endpoint when the host changes", () => {
	const client = createClient("example")
	client.host = "wroom.io"
	assert.equal(client.documentAPIEndpoint, "https://example.cdn.wroom.io/api/v2")
})

test("keeps a documentAPIEndpoint override when the host changes", () => {
	const client = createClient("example", { documentAPIEndpoint: "https://example.com/proxy" })
	client.host = "eu.prismic.io"
	assert.equal(client.documentAPIEndpoint, "https://example.com/proxy")
})

test("does not infer the host from an endpoint", () => {
	const client = createClient("example", {
		documentAPIEndpoint: "https://example.cdn.eu.prismic.io/api/v2",
	})
	assert.equal(client.host, "prismic.io")
	assert.equal(client.documentAPIEndpoint, "https://example.cdn.eu.prismic.io/api/v2")
	assert.equal(createClient("https://example.cdn.eu.prismic.io/api/v2").host, "prismic.io")
})

test("warns in development when given an endpoint", (t) => {
	const warn = t.mock.method(console, "warn", () => {})
	process.env.NODE_ENV = "development"
	t.after(() => delete process.env.NODE_ENV)
	createClient("https://example.cdn.eu.prismic.io/api/v2")
	assert.match(getWarnings(warn), /deprecated.*createClient\("example"\)/i)
})

test("throws when given an invalid repository name", () => {
	const fn = () => createClient("invalid name")
	assert.throws(fn, PrismicError)
	assert.throws(fn, /invalid prismic repository name/i)
	assert.throws(() => createClient(""), /invalid prismic repository name/i)
})

test("throws when given an invalid endpoint", () => {
	const fn = () => createClient("https://invalid url.cdn.prismic.io/api/v2")
	assert.throws(fn, PrismicError)
	assert.throws(fn, /invalid prismic repository name/i)
})

test("throws in development when given an incompatible endpoint", (t) => {
	process.env.NODE_ENV = "development"
	t.after(() => delete process.env.NODE_ENV)
	const invalid = () => createClient("https://example.cdn.prismic.io/api/v1")
	assert.throws(invalid, PrismicError)
	assert.throws(invalid, /only supports prismic rest api v2/i)
	assert.doesNotThrow(() => createClient("https://example.com/custom"))
})

test("warns in development when given a non-CDN endpoint", (t) => {
	const warn = t.mock.method(console, "warn", () => {})
	process.env.NODE_ENV = "development"
	t.after(() => delete process.env.NODE_ENV)
	createClient("https://example.prismic.io/api/v2")
	assert.match(getWarnings(warn), /endpoint-must-use-cdn/i)
	warn.mock.resetCalls()
	createClient("https://example.com/custom")
	assert.doesNotMatch(getWarnings(warn), /endpoint-must-use-cdn/i)
	createClient("https://example.cdn.prismic.io/api/v2")
	assert.doesNotMatch(getWarnings(warn), /endpoint-must-use-cdn/i)
	createClient("https://example.cdn.eu.prismic.io/api/v2")
	createClient("https://example.cdn.wroom.io/api/v2")
	assert.doesNotMatch(getWarnings(warn), /endpoint-must-use-cdn/i)
	createClient("https://example.wroom.io/api/v2")
	assert.match(getWarnings(warn), /endpoint-must-use-cdn/i)
})

test("warns in development when endpoint and documentAPIEndpoint option don't match", (t) => {
	const warn = t.mock.method(console, "warn", () => {})
	process.env.NODE_ENV = "development"
	t.after(() => delete process.env.NODE_ENV)
	createClient("https://foo.cdn.prismic.io/api/v2", {
		documentAPIEndpoint: "https://bar.prismic.io/api/v2",
	})
	assert.match(getWarnings(warn), /prefer-repository-name/i)
})

test("warns in development when a repository name cannot be inferred from an endpoint", (t) => {
	const warn = t.mock.method(console, "warn", () => {})
	process.env.NODE_ENV = "development"
	t.after(() => delete process.env.NODE_ENV)
	createClient("https://example.com/custom")
	assert.match(getWarnings(warn), /prefer-repository-name/i)
})

test("uses global fetch by default", async (t) => {
	t.mock.property(globalThis, "fetch", async () => Response.json("foo"))
	const client = createClient("example")
	const res = await client.fetchFn("https://example.com")
	assert.equal(await res.json(), "foo")
})

test("throws if fetch is unavailable", (t) => {
	t.mock.property(globalThis, "fetch", undefined)
	const invalid = () => createClient("example")
	assert.throws(invalid, PrismicError)
	assert.throws(invalid, /fetch implementation was not provided/i)
})

test("accepts a custom fetch", async () => {
	const fetch = mock.fn(async () => new Response())
	const client = createClient("example", { fetch })
	assert.equal(client.fetchFn, fetch)
})

test("throws if given fetch is not a function", (t) => {
	t.mock.property(globalThis, "fetch", undefined)
	const invalid = () =>
		// @ts-expect-error - Intentional wrong type
		createClient("example", { fetch: "invalid" })
	assert.throws(invalid, PrismicError)
	assert.throws(invalid, /fetch must be a function/i)
})

test("supports routes", async () => {
	const client = mockFetch(
		createClient(endpoint, {
			routes: [{ type: docs.default.type, path: "/:uid" }],
		}),
	)
	await client.get()
	assert.equal(
		getSearches(client).at(-1)?.get("routes"),
		`[{"type":"${docs.default.type}","path":"/:uid"}]`,
	)
})

function getWarnings(warn: Mock<typeof console.warn>) {
	return warn.mock.calls.map((call) => call.arguments[0]).join("\n")
}
