import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { buildQueryURL } from "@prismicio/client"
import pkg from "@prismicio/client/package.json" with { type: "json" }

import { endpoint } from "./utils.ts"

test("returns a content api url", () => {
	const res = new URL(buildQueryURL(endpoint, { ref: "foo" }))
	assert.equal(res.origin, new URL(endpoint).origin)
	assert.equal(res.pathname, new URL("documents/search", endpoint).pathname)
})

test("supports an endpoint without a trailing slash", () => {
	const res = buildQueryURL(endpoint.replace(/\/$/, ""), { ref: "foo" })
	assert.equal(res, buildQueryURL(endpoint, { ref: "foo" }))
})

test("includes ref", () => {
	const res = buildQueryURL(endpoint, { ref: "foo" })
	assert.equal(new URL(res).searchParams.get("ref"), "foo")
})

test("supports access token", () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		accessToken: "accessToken",
	})
	assert.equal(new URL(res).searchParams.get("access_token"), "accessToken")
})

test("supports page size", () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		pageSize: 1,
	})
	assert.equal(new URL(res).searchParams.get("pageSize"), "1")
})

test("supports page", () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		page: 2,
	})
	assert.equal(new URL(res).searchParams.get("page"), "2")
})

test("supports after", () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		after: "after",
	})
	assert.equal(new URL(res).searchParams.get("after"), "after")
})

test("supports single filter", () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		filters: "[has(my.document.title)]",
	})
	assert.equal(new URL(res).searchParams.get("q"), "[[has(my.document.title)]]")
})

test("supports multiple filters", () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		filters: ["[has(my.document.title)]", "[has(my.document.subtitle)]"],
	})
	assert.deepEqual(new URL(res).searchParams.getAll("q"), [
		"[[has(my.document.title)]]",
		"[[has(my.document.subtitle)]]",
	])
})

test("supports predicates", () => {
	const single = buildQueryURL(endpoint, { ref: "foo", predicates: "[foo]" })
	assert.equal(new URL(single).searchParams.get("q"), "[[foo]]")
	const multiple = buildQueryURL(endpoint, { ref: "foo", predicates: ["[foo]", "[bar]"] })
	assert.deepEqual(new URL(multiple).searchParams.getAll("q"), ["[[foo]]", "[[bar]]"])
})

describe("fetch", () => {
	test("supports single fetch", () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			fetch: "page.bar",
		})
		assert.equal(new URL(res).searchParams.get("fetch"), "page.bar")
	})

	test("supports multiple fetch", () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			fetch: ["page.bar", "page.baz"],
		})
		assert.equal(new URL(res).searchParams.get("fetch"), "page.bar,page.baz")
	})
})

describe("fetchLinks", () => {
	test("supports single fetchLinks", () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			fetchLinks: "page.foo",
		})
		assert.equal(new URL(res).searchParams.get("fetchLinks"), "page.foo")
	})

	test("supports multiple fetchLinks", () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			fetchLinks: ["page.bar", "page.baz"],
		})
		assert.equal(new URL(res).searchParams.get("fetchLinks"), "page.bar,page.baz")
	})
})

test("supports graphQuery", () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		graphQuery: "graphQuery",
	})
	assert.equal(new URL(res).searchParams.get("graphQuery"), "graphQuery")
})

test("supports lang", () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		lang: "lang",
	})
	assert.equal(new URL(res).searchParams.get("lang"), "lang")
})

describe("orderings", () => {
	test("supports single ordering", () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			orderings: { field: "foo" },
		})
		assert.equal(new URL(res).searchParams.get("orderings"), "[foo]")
	})

	test("supports multiple orderings", () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			orderings: [{ field: "foo" }, { field: "bar", direction: "desc" }],
		})
		assert.equal(new URL(res).searchParams.get("orderings"), "[foo,bar desc]")
	})

	test("supports single string ordering", () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			orderings: "foo",
		})
		assert.equal(new URL(res).searchParams.get("orderings"), "[foo]")
	})
})

describe("routes", () => {
	test("supports single route", () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			routes: { type: "page", path: "/:uid" },
		})
		assert.equal(new URL(res).searchParams.get("routes"), '[{"type":"page","path":"/:uid"}]')
	})

	test("supports multiple routes", () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			routes: [{ type: "page", path: "/:uid" }],
		})
		assert.equal(new URL(res).searchParams.get("routes"), '[{"type":"page","path":"/:uid"}]')
	})

	test("supports single string route", () => {
		const res = buildQueryURL(endpoint, {
			ref: "foo",
			routes: '[{"type":"page","path":"/:uid"}]',
		})
		assert.equal(new URL(res).searchParams.get("routes"), '[{"type":"page","path":"/:uid"}]')
	})
})

test("supports broken route", () => {
	const res = buildQueryURL(endpoint, {
		ref: "foo",
		brokenRoute: "brokenRoute",
	})
	assert.equal(new URL(res).searchParams.get("brokenRoute"), "brokenRoute")
})

test("includes x-c version parameter", () => {
	const res = buildQueryURL(endpoint, { ref: "foo" })
	assert.equal(new URL(res).searchParams.get("x-c"), `js-${pkg.version}`)
})

test("includes x-d parameter in development", (t) => {
	process.env.NODE_ENV = "development"
	t.after(() => delete process.env.NODE_ENV)
	const dev = buildQueryURL(endpoint, { ref: "foo" })
	assert.ok(new URL(dev).searchParams.has("x-d"))
	delete process.env.NODE_ENV
	const prod = buildQueryURL(endpoint, { ref: "foo" })
	assert.equal(new URL(prod).searchParams.has("x-d"), false)
})

for (const { args, warning } of [
	{ args: { filters: "[foo]" }, warning: /filters-must-be-an-array/ },
	{ args: { orderings: "foo" }, warning: /convert it to an array of objects/ },
	{ args: { orderings: ["foo"] }, warning: /object form: { field: "foo" }/ },
	{ args: { orderings: ["foo desc"] }, warning: /{ field: "foo", direction: "desc" }/ },
]) {
	test(`warns about deprecated ${JSON.stringify(args)} in development`, (t) => {
		const warn = t.mock.method(console, "warn", () => {})
		buildQueryURL(endpoint, { ref: "foo", ...args })
		assert.equal(warn.mock.callCount(), 0)
		process.env.NODE_ENV = "development"
		t.after(() => delete process.env.NODE_ENV)
		buildQueryURL(endpoint, { ref: "foo", ...args })
		assert.ok(warn.mock.calls.some((call) => warning.test(call.arguments[0])))
	})
}

test("does not warn about supported params in development", (t) => {
	const warn = t.mock.method(console, "warn", () => {})
	process.env.NODE_ENV = "development"
	t.after(() => delete process.env.NODE_ENV)
	buildQueryURL(endpoint, { ref: "foo", filters: ["[foo]"], orderings: [{ field: "foo" }] })
	assert.equal(warn.mock.callCount(), 0)
})
