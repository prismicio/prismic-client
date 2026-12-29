import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicError, getRepositoryEndpoint } from "@prismicio/client"

test("returns Content API CDN URL", async () => {
	const endpoint = getRepositoryEndpoint("example")
	assert.equal(endpoint, "https://example.cdn.prismic.io/api/v2")
})

test("returns a URL on the given host", async () => {
	assert.equal(
		getRepositoryEndpoint("example", { host: "eu.prismic.io" }),
		"https://example.cdn.eu.prismic.io/api/v2",
	)
	assert.equal(
		getRepositoryEndpoint("example", { host: "wroom.io" }),
		"https://example.cdn.wroom.io/api/v2",
	)
	assert.equal(
		getRepositoryEndpoint("example", { host: "" }),
		"https://example.cdn.prismic.io/api/v2",
	)
	assert.equal(
		getRepositoryEndpoint("example", { host: "wroom.test" }),
		"http://example.cdn.wroom.test/api/v2",
	)
})

test("throws if an invalid repository name is given", async () => {
	assert.throws(() => getRepositoryEndpoint("this is invalid"), /invalid Prismic repository name/i)
	assert.throws(() => getRepositoryEndpoint("this is invalid"), PrismicError)
})
