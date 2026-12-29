import assert from "node:assert/strict"
import { describe } from "node:test"

import { buildQueryURL } from "@prismicio/client"
import pkg from "@prismicio/client/package.json" with { type: "json" }

import { assertSearchParam } from "./assert.ts"
import { it } from "./it.ts"

it("returns a content api url", async ({ endpoint }) => {
	const res = new URL(buildQueryURL(endpoint, { ref: "foo" }))
	assert.equal(res.origin, new URL(endpoint).origin)
	assert.equal(res.pathname, new URL("documents/search", endpoint).pathname)
})

it("includes ref", async ({ endpoint }) => {
	const res = buildQueryURL(endpoint, { ref: "foo" })
	assertSearchParam(res, "ref", "foo")
})

it("supports access token", async ({ endpoint }) => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		accessToken: "accessToken",
	})
	assertSearchParam(res, "access_token", "accessToken")
})

it("supports page size", async ({ endpoint }) => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		pageSize: 1,
	})
	assertSearchParam(res, "pageSize", "1")
})

it("supports page", async ({ endpoint }) => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		page: 2,
	})
	assertSearchParam(res, "page", "2")
})

it("supports after", async ({ endpoint }) => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		after: "after",
	})
	assertSearchParam(res, "after", "after")
})

it("supports single filter", async ({ endpoint }) => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		filters: "[has(my.document.title)]",
	})
	assertSearchParam(res, "q", "[[has(my.document.title)]]")
})

it("supports multiple filters", async ({ endpoint }) => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		filters: ["[has(my.document.title)]", "[has(my.document.subtitle)]"],
	})
	assertSearchParam(res, "q", "[[has(my.document.title)]]")
	assertSearchParam(res, "q", "[[has(my.document.subtitle)]]")
})

describe("fetch", () => {
	it("supports single fetch", async ({ endpoint }) => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			fetch: "page.bar",
		})
		assertSearchParam(res, "fetch", "page.bar")
	})

	it("supports multiple fetch", async ({ endpoint }) => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			fetch: ["page.bar", "page.baz"],
		})
		assertSearchParam(res, "fetch", "page.bar,page.baz")
	})
})

describe("fetchLinks", () => {
	it("supports single fetchLinks", async ({ endpoint }) => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			fetchLinks: "page.foo",
		})
		assertSearchParam(res, "fetchLinks", "page.foo")
	})

	it("supports multiple fetchLinks", async ({ endpoint }) => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			fetchLinks: ["page.bar", "page.baz"],
		})
		assertSearchParam(res, "fetchLinks", "page.bar,page.baz")
	})
})

it("supports graphQuery", async ({ endpoint }) => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		graphQuery: "graphQuery",
	})
	assertSearchParam(res, "graphQuery", "graphQuery")
})

it("supports lang", async ({ endpoint }) => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		lang: "lang",
	})
	assertSearchParam(res, "lang", "lang")
})

describe("orderings", () => {
	it("supports single ordering", async ({ endpoint }) => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			orderings: { field: "foo" },
		})
		assertSearchParam(res, "orderings", "[foo]")
	})

	it("supports multiple orderings", async ({ endpoint }) => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			orderings: [{ field: "foo" }, { field: "bar", direction: "desc" }],
		})
		assertSearchParam(res, "orderings", "[foo,bar desc]")
	})

	it("supports single string ordering", async ({ endpoint }) => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			orderings: "foo",
		})
		assertSearchParam(res, "orderings", "[foo]")
	})
})

describe("routes", () => {
	it("supports single route", async ({ endpoint }) => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			routes: { type: "page", path: "/:uid" },
		})
		assertSearchParam(res, "routes", '[{"type":"page","path":"/:uid"}]')
	})

	it("supports multiple routes", async ({ endpoint }) => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			routes: [{ type: "page", path: "/:uid" }],
		})
		assertSearchParam(res, "routes", '[{"type":"page","path":"/:uid"}]')
	})

	it("supports single string route", async ({ endpoint }) => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			routes: '[{"type":"page","path":"/:uid"}]',
		})
		assertSearchParam(res, "routes", '[{"type":"page","path":"/:uid"}]')
	})
})

it("supports broken route", async ({ endpoint }) => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		brokenRoute: "brokenRoute",
	})
	assertSearchParam(res, "brokenRoute", "brokenRoute")
})

it("includes x-c version parameter", async ({ endpoint }) => {
	const res = buildQueryURL(endpoint, { ref: "foo" })
	assertSearchParam(res, "x-c", `js-${pkg.version}`)
})

it("includes x-d parameter in development", async ({ endpoint, stub }) => {
	const prod = buildQueryURL(endpoint, { ref: "foo" })
	assert.equal(new URL(prod).searchParams.has("x-d"), false)
	stub(process.env, "NODE_ENV", "development")
	const dev = buildQueryURL(endpoint, { ref: "foo" })
	assertSearchParam(dev, "x-d")
})
