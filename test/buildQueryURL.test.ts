import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { buildQueryURL } from "@prismicio/client"
import pkg from "@prismicio/client/package.json" with { type: "json" }

import { assertSearchParam } from "./assert.ts"
import { endpoint } from "./utils.ts"

test("returns a content api url", async () => {
	const res = new URL(buildQueryURL(endpoint, { ref: "foo" }))
	assert.equal(res.origin, new URL(endpoint).origin)
	assert.equal(res.pathname, new URL("documents/search", endpoint).pathname)
})

test("includes ref", async () => {
	const res = buildQueryURL(endpoint, { ref: "foo" })
	assertSearchParam(res, "ref", "foo")
})

test("supports access token", async () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		accessToken: "accessToken",
	})
	assertSearchParam(res, "access_token", "accessToken")
})

test("supports page size", async () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		pageSize: 1,
	})
	assertSearchParam(res, "pageSize", "1")
})

test("supports page", async () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		page: 2,
	})
	assertSearchParam(res, "page", "2")
})

test("supports after", async () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		after: "after",
	})
	assertSearchParam(res, "after", "after")
})

test("supports single filter", async () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		filters: "[has(my.document.title)]",
	})
	assertSearchParam(res, "q", "[[has(my.document.title)]]")
})

test("supports multiple filters", async () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		filters: ["[has(my.document.title)]", "[has(my.document.subtitle)]"],
	})
	assertSearchParam(res, "q", "[[has(my.document.title)]]")
	assertSearchParam(res, "q", "[[has(my.document.subtitle)]]")
})

describe("fetch", () => {
	test("supports single fetch", async () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			fetch: "page.bar",
		})
		assertSearchParam(res, "fetch", "page.bar")
	})

	test("supports multiple fetch", async () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			fetch: ["page.bar", "page.baz"],
		})
		assertSearchParam(res, "fetch", "page.bar,page.baz")
	})
})

describe("fetchLinks", () => {
	test("supports single fetchLinks", async () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			fetchLinks: "page.foo",
		})
		assertSearchParam(res, "fetchLinks", "page.foo")
	})

	test("supports multiple fetchLinks", async () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			fetchLinks: ["page.bar", "page.baz"],
		})
		assertSearchParam(res, "fetchLinks", "page.bar,page.baz")
	})
})

test("supports graphQuery", async () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		graphQuery: "graphQuery",
	})
	assertSearchParam(res, "graphQuery", "graphQuery")
})

test("supports lang", async () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		lang: "lang",
	})
	assertSearchParam(res, "lang", "lang")
})

describe("orderings", () => {
	test("supports single ordering", async () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			orderings: { field: "foo" },
		})
		assertSearchParam(res, "orderings", "[foo]")
	})

	test("supports multiple orderings", async () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			orderings: [{ field: "foo" }, { field: "bar", direction: "desc" }],
		})
		assertSearchParam(res, "orderings", "[foo,bar desc]")
	})

	test("supports single string ordering", async () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			orderings: "foo",
		})
		assertSearchParam(res, "orderings", "[foo]")
	})
})

describe("routes", () => {
	test("supports single route", async () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			routes: { type: "page", path: "/:uid" },
		})
		assertSearchParam(res, "routes", '[{"type":"page","path":"/:uid"}]')
	})

	test("supports multiple routes", async () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			routes: [{ type: "page", path: "/:uid" }],
		})
		assertSearchParam(res, "routes", '[{"type":"page","path":"/:uid"}]')
	})

	test("supports single string route", async () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			routes: '[{"type":"page","path":"/:uid"}]',
		})
		assertSearchParam(res, "routes", '[{"type":"page","path":"/:uid"}]')
	})
})

test("supports broken route", async () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		brokenRoute: "brokenRoute",
	})
	assertSearchParam(res, "brokenRoute", "brokenRoute")
})

test("includes x-c version parameter", async () => {
	const res = buildQueryURL(endpoint, { ref: "foo" })
	assertSearchParam(res, "x-c", `js-${pkg.version}`)
})

test("includes x-d parameter in development", async (t) => {
	const prod = buildQueryURL(endpoint, { ref: "foo" })
	assert.equal(new URL(prod).searchParams.has("x-d"), false)
	process.env.NODE_ENV = "development"
	t.after(() => delete process.env.NODE_ENV)
	const dev = buildQueryURL(endpoint, { ref: "foo" })
	assertSearchParam(dev, "x-d")
})
