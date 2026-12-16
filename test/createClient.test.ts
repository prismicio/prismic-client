import { vi } from "vitest"

import { Client, PrismicError, createClient } from "../src"
import { it } from "./it"

it("returns a Client", ({ expect }) => {
	const client = createClient("example")
	expect(client).toBeInstanceOf(Client)
})

it("accepts a repository name", ({ expect }) => {
	const client = createClient("example")
	expect(client.repositoryName).toBe("example")
	expect(client.documentAPIEndpoint).toBe("https://example.cdn.prismic.io/api/v2")
})

it("accepts an endpoint", ({ expect }) => {
	const client = createClient("https://example.cdn.prismic.io/api/v2")
	expect(client.repositoryName).toBe("example")
	expect(client.documentAPIEndpoint).toBe("https://example.cdn.prismic.io/api/v2")
})

it("accepts a host", ({ expect }) => {
	const client = createClient("example", { host: "eu.prismic.io" })
	expect(client.host).toBe("eu.prismic.io")
	expect(client.documentAPIEndpoint).toBe("https://example.cdn.eu.prismic.io/api/v2")
})

it("accepts any Prismic host", ({ expect }) => {
	const client = createClient("example", { host: "marketing-tools-wroom.com" })
	expect(client.documentAPIEndpoint).toBe("https://example.cdn.marketing-tools-wroom.com/api/v2")
})

it("throws when given an invalid host", ({ expect }) => {
	const fn = () => createClient("example", { host: "https://wroom.io" })
	expect(fn).toThrow(PrismicError)
	expect(fn).toThrow(/invalid prismic host/i)
	expect(() =>
		createClient("example", {
			host: "wroom.io/",
			documentAPIEndpoint: "https://example.com/proxy",
		}),
	).toThrow(/invalid prismic host/i)
})

it("uses prismic.io as the default host", ({ expect }) => {
	const client = createClient("example")
	expect(client.host).toBe("prismic.io")
})

it("uses http for .test and localhost hosts", ({ expect }) => {
	expect(createClient("example", { host: "wroom.test" }).documentAPIEndpoint).toBe(
		"http://example.cdn.wroom.test/api/v2",
	)
	expect(createClient("example", { host: "localhost:8080" }).documentAPIEndpoint).toBe(
		"http://example.cdn.localhost:8080/api/v2",
	)
})

it("moves the Document API endpoint when the host changes", ({ expect }) => {
	const client = createClient("example")
	client.host = "wroom.io"
	expect(client.documentAPIEndpoint).toBe("https://example.cdn.wroom.io/api/v2")
})

it("keeps a documentAPIEndpoint override when the host changes", ({ expect }) => {
	const client = createClient("example", { documentAPIEndpoint: "https://example.com/proxy" })
	client.host = "eu.prismic.io"
	expect(client.documentAPIEndpoint).toBe("https://example.com/proxy")
})

it("infers the host from a Prismic documentAPIEndpoint", ({ expect }) => {
	const host = (documentAPIEndpoint: string) =>
		createClient("example", { documentAPIEndpoint }).host
	expect(host("https://example.cdn.eu.prismic.io/api/v2")).toBe("eu.prismic.io")
	expect(host("https://example.cdn.prismic.io/api/v2")).toBe("prismic.io")
	expect(host("https://example.cdn.EU.Prismic.io/api/v2")).toBe("eu.prismic.io")
	expect(host("https://user.name@example.cdn.eu.prismic.io/api/v2")).toBe("eu.prismic.io")
	expect(host("https://example.wroom.io/api/v2")).toBe("wroom.io")
	expect(host("https://example.cdn.marketing-tools-wroom.com/api/v2")).toBe(
		"marketing-tools-wroom.com",
	)
	expect(host("http://example.cdn.wroom.test/api/v2")).toBe("wroom.test")
	expect(host("https://example.com/proxy")).toBe("prismic.io")
	expect(host("https://example.prismic.io.example.com/api/v2")).toBe("prismic.io")
	expect(
		createClient("example", {
			host: "wroom.io",
			documentAPIEndpoint: "https://example.cdn.eu.prismic.io/api/v2",
		}).host,
	).toBe("wroom.io")
})

it("infers the host from an endpoint", ({ expect }) => {
	const client = createClient("https://example.cdn.eu.prismic.io/api/v2")
	expect(client.repositoryName).toBe("example")
	expect(client.host).toBe("eu.prismic.io")
	expect(
		createClient("https://example.cdn.eu.prismic.io/api/v2", {
			documentAPIEndpoint: "https://example.com/proxy",
		}).host,
	).toBe("eu.prismic.io")
	expect(
		createClient("https://example.cdn.prismic.io/api/v2", {
			documentAPIEndpoint: "https://example.cdn.eu.prismic.io/api/v2",
		}).host,
	).toBe("eu.prismic.io")
})

it("warns in development when given an endpoint", ({ expect }) => {
	vi.stubEnv("NODE_ENV", "development")
	createClient("https://example.cdn.eu.prismic.io/api/v2")
	expect(console.warn).toBeCalledWith(expect.stringMatching(/deprecated.*host: "eu\.prismic\.io"/i))
	vi.unstubAllEnvs()
})

it("hints in development when documentAPIEndpoint can be replaced by host", ({ expect }) => {
	vi.stubEnv("NODE_ENV", "development")
	createClient("example", { documentAPIEndpoint: "https://example.cdn.wroom.io/api/v2" })
	expect(console.warn).toBeCalledWith(expect.stringMatching(/host: "wroom\.io".*prefer-host/i))
	vi.mocked(console.warn).mockClear()
	createClient("example", { documentAPIEndpoint: "https://example.com/proxy" })
	createClient("other", { documentAPIEndpoint: "https://example.cdn.eu.prismic.io/api/v2" })
	expect(console.warn).not.toBeCalledWith(expect.stringMatching(/prefer-host/i))
	vi.unstubAllEnvs()
})

it("throws when given an invalid repository name", ({ expect }) => {
	const fn = () => createClient("invalid name")
	expect(fn).toThrow(PrismicError)
	expect(fn).toThrow(/invalid prismic repository name/i)
	expect(() => createClient("")).toThrow(/invalid prismic repository name/i)
})

it("throws when given an invalid endpoint", ({ expect }) => {
	const fn = () => createClient("https://invalid url.cdn.prismic.io/api/v2")
	expect(fn).toThrow(PrismicError)
	expect(fn).toThrow(/invalid prismic repository name/i)
})

it("throws in development when given an incompatible endpoint", ({ expect }) => {
	vi.stubEnv("NODE_ENV", "development")
	const invalid = () => createClient("https://example.cdn.prismic.io/api/v1")
	expect(invalid).toThrow(PrismicError)
	expect(invalid).toThrow(/only supports prismic rest api v2/i)
	expect(() => createClient("https://example.com/custom")).not.toThrow()
	vi.unstubAllEnvs()
})

it("warns in development when given a non-CDN endpoint", ({ expect }) => {
	vi.stubEnv("NODE_ENV", "development")
	createClient("https://example.prismic.io/api/v2")
	expect(console.warn).toBeCalledWith(expect.stringMatching(/endpoint-must-use-cdn/i))
	vi.mocked(console.warn).mockClear()
	createClient("https://example.com/custom")
	expect(console.warn).not.toBeCalledWith(expect.stringMatching(/endpoint-must-use-cdn/i))
	createClient("https://example.cdn.prismic.io/api/v2")
	expect(console.warn).not.toBeCalledWith(expect.stringMatching(/endpoint-must-use-cdn/i))
	createClient("https://example.cdn.eu.prismic.io/api/v2")
	createClient("https://example.cdn.wroom.io/api/v2")
	expect(console.warn).not.toBeCalledWith(expect.stringMatching(/endpoint-must-use-cdn/i))
	createClient("https://example.wroom.io/api/v2")
	expect(console.warn).toBeCalledWith(expect.stringMatching(/endpoint-must-use-cdn/i))
	vi.unstubAllEnvs()
})

it("warns in development when endpoint and documentAPIEndpoint option don't match", ({
	expect,
}) => {
	vi.stubEnv("NODE_ENV", "development")
	createClient("https://foo.cdn.prismic.io/api/v2", {
		documentAPIEndpoint: "https://bar.prismic.io/api/v2",
	})
	expect(console.warn).toBeCalledWith(expect.stringMatching(/prefer-repository-name/i))
	vi.unstubAllEnvs()
})

it("warns in development when a repository name cannot be inferred from an endpoint", ({
	expect,
}) => {
	vi.stubEnv("NODE_ENV", "development")
	createClient("https://example.com/custom")
	expect(console.warn).toBeCalledWith(expect.stringMatching(/prefer-repository-name/i))
	vi.unstubAllEnvs()
})

it("uses global fetch by default", async ({ expect }) => {
	vi.stubGlobal("fetch", vi.fn().mockResolvedValue("foo"))
	const client = createClient("example")
	const res = await client.fetchFn("https://example.com")
	expect(res).toBe("foo")
	vi.unstubAllGlobals()
})

it("throws if fetch is unavailable", ({ expect }) => {
	vi.stubGlobal("fetch", undefined)
	const invalid = () => createClient("example")
	expect(invalid).toThrow(PrismicError)
	expect(invalid).toThrow(/fetch implementation was not provided/i)
	vi.unstubAllGlobals()
})

it("accepts a custom fetch", async ({ expect }) => {
	const fetch = vi.fn()
	const client = createClient("example", { fetch })
	expect(client.fetchFn).toBe(fetch)
})

it("throws if given fetch is not a function", ({ expect }) => {
	vi.stubGlobal("fetch", undefined)
	const invalid = () =>
		// @ts-expect-error - Intentional wrong type
		createClient("example", { fetch: "invalid" })
	expect(invalid).toThrow(PrismicError)
	expect(invalid).toThrow(/fetch must be a function/i)
	vi.unstubAllGlobals()
})

it("supports routes", async ({ expect, endpoint, docs }) => {
	const client = createClient(endpoint, {
		routes: [{ type: docs.default.type, path: "/:uid" }],
	})
	vi.spyOn(client, "fetchFn")
	await client.get()
	expect(client).toHaveLastFetchedContentAPI({
		routes: `[{"type":"${docs.default.type}","path":"/:uid"}]`,
	})
})
