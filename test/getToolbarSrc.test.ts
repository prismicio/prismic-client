import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicError, getToolbarSrc } from "@prismicio/client"

test("returns the default URL for the Prismic Toolbar script", async () => {
	const res = getToolbarSrc("example")
	assert.equal(res, "https://static.cdn.prismic.io/prismic.js?repo=example")
})

test("returns a URL for the Prismic Toolbar v5 script with version 5", async () => {
	const res = getToolbarSrc("example", { version: 5 })
	assert.equal(res, "https://static.cdn.prismic.io/prismic.js?repo=example&v=5")
})

test("returns a URL for a repository on the given host", async () => {
	const res = getToolbarSrc("example", { version: 5, host: "eu.prismic.io" })
	assert.equal(res, "https://static.cdn.prismic.io/prismic.js?repo=example.eu.prismic.io&v=5")
	assert.equal(
		getToolbarSrc("example", { host: "wroom.io" }),
		"https://static.cdn.prismic.io/prismic.js?repo=example.wroom.io",
	)
	assert.equal(
		getToolbarSrc("example", { host: "prismic.io" }),
		"https://static.cdn.prismic.io/prismic.js?repo=example",
	)
})

test("throws if an invalid repository name is given", async () => {
	assert.throws(() => getToolbarSrc("this is invalid"), /invalid prismic repository name/i)
	assert.throws(() => getToolbarSrc("this is invalid"), PrismicError)
})

test("throws if an invalid host is given", async () => {
	assert.throws(
		() => getToolbarSrc("example", { host: "https://prismic.io/prismic-toolbar/pr-42" }),
		/invalid prismic host/i,
	)
	assert.throws(
		() => getToolbarSrc("example", { host: "evil.com\\.prismic.io" }),
		/invalid prismic host/i,
	)
})
