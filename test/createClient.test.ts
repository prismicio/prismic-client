import assert from "node:assert/strict"
import { test } from "node:test"

import { Client, PrismicError, createClient } from "@prismicio/client"

import {
	docs,
	endpoint,
	getRepositoryRequests,
	getSearches,
	mockFetch,
	mockResponses,
} from "./utils.ts"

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
	assert.ok(
		warn.mock.calls.some((call) =>
			/deprecated.*createClient\("example"\)/i.test(call.arguments[0]),
		),
	)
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

test("throws when given an invalid documentAPIEndpoint", () => {
	const fn = () => createClient("example", { documentAPIEndpoint: "invalid" })
	assert.throws(fn, PrismicError)
	assert.throws(fn, /documentAPIEndpoint is not a valid URL/i)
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
	assert.ok(warn.mock.calls.some((call) => /endpoint-must-use-cdn/i.test(call.arguments[0])))
	warn.mock.resetCalls()
	createClient("https://example.com/custom")
	assert.equal(
		warn.mock.calls.some((call) => /endpoint-must-use-cdn/i.test(call.arguments[0])),
		false,
	)
	createClient("https://example.cdn.prismic.io/api/v2")
	assert.equal(
		warn.mock.calls.some((call) => /endpoint-must-use-cdn/i.test(call.arguments[0])),
		false,
	)
	createClient("https://example.cdn.eu.prismic.io/api/v2")
	createClient("https://example.cdn.wroom.io/api/v2")
	assert.equal(
		warn.mock.calls.some((call) => /endpoint-must-use-cdn/i.test(call.arguments[0])),
		false,
	)
	createClient("https://example.wroom.io/api/v2")
	assert.ok(warn.mock.calls.some((call) => /endpoint-must-use-cdn/i.test(call.arguments[0])))
})

test("prefers documentAPIEndpoint and warns when it doesn't match the endpoint", (t) => {
	const warn = t.mock.method(console, "warn", () => {})
	const endpoint = "https://foo.cdn.prismic.io/api/v2"
	const documentAPIEndpoint = "https://bar.cdn.prismic.io/api/v2"
	createClient(endpoint, { documentAPIEndpoint: endpoint })
	createClient("foo", { documentAPIEndpoint })
	assert.equal(warn.mock.callCount(), 0)
	const client = createClient(endpoint, { documentAPIEndpoint })
	assert.equal(client.documentAPIEndpoint, documentAPIEndpoint)
	assert.ok(
		warn.mock.calls.some((call) => /multiple incompatible endpoints/i.test(call.arguments[0])),
	)
})

test("warns when a repository name cannot be inferred from an endpoint", (t) => {
	const warn = t.mock.method(console, "warn", () => {})
	createClient("https://example.com/custom")
	assert.ok(warn.mock.calls.some((call) => /name could not be inferred/i.test(call.arguments[0])))
})

test("only checks endpoints in development", (t) => {
	const warn = t.mock.method(console, "warn", () => {})
	assert.doesNotThrow(() => createClient("https://example.cdn.prismic.io/api/v1"))
	createClient("https://example.prismic.io/api/v2")
	assert.equal(warn.mock.callCount(), 0)
	process.env.NODE_ENV = "development"
	t.after(() => delete process.env.NODE_ENV)
	createClient("example")
	assert.equal(warn.mock.callCount(), 0)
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

test("accepts a custom fetch", () => {
	const fetch = async () => new Response()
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

test("supports ref", async () => {
	const client = mockFetch(createClient("example", { ref: "foo" }))
	mockResponses(client)
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("ref"), "foo")
})

test("supports accessToken", async () => {
	const client = mockFetch(createClient("example", { accessToken: "foo" }))
	mockResponses(client)
	await client.get()
	assert.equal(getRepositoryRequests(client)[0].get("access_token"), "foo")
	assert.equal(getSearches(client).at(-1)?.get("access_token"), "foo")
	await client.get({ accessToken: "bar" })
	assert.equal(getSearches(client).at(-1)?.get("access_token"), "bar")
})

test("supports brokenRoute", async () => {
	const client = mockFetch(createClient("example", { brokenRoute: "/foo" }))
	mockResponses(client)
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("brokenRoute"), "/foo")
	await client.get({ brokenRoute: "/bar" })
	assert.equal(getSearches(client).at(-1)?.get("brokenRoute"), "/bar")
})

test("supports defaultParams", async () => {
	const client = mockFetch(
		createClient("example", { defaultParams: { lang: "foo", pageSize: 10 } }),
	)
	mockResponses(client)
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("lang"), "foo")
	assert.equal(getSearches(client).at(-1)?.get("pageSize"), "10")
	await client.get({ lang: "bar" })
	assert.equal(getSearches(client).at(-1)?.get("lang"), "bar")
	assert.equal(getSearches(client).at(-1)?.get("pageSize"), "10")
})

test("supports fetchOptions", async () => {
	const client = mockFetch(
		createClient("example", {
			fetchOptions: { cache: "no-cache", headers: { foo: "client", bar: "client" } },
		}),
	)
	mockResponses(client)
	await client.get()
	assert.partialDeepStrictEqual(client.fetchFn.mock.calls.at(-1)?.arguments[1], {
		cache: "no-cache",
		headers: { foo: "client", bar: "client" },
	})
	await client.get({ fetchOptions: { cache: "reload", headers: { bar: "request" } } })
	assert.partialDeepStrictEqual(client.fetchFn.mock.calls.at(-1)?.arguments[1], {
		cache: "reload",
		headers: { foo: "client", bar: "request" },
	})
})
