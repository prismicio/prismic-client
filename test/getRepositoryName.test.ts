import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicError, getRepositoryName } from "@prismicio/client"

test("returns the repository name from a valid Prismic Document API endpoint", async () => {
	assert.equal(getRepositoryName("https://example.cdn.prismic.io/api/v2"), "example")
	assert.equal(getRepositoryName("https://example.cdn.wroom.io/api/v2"), "example")
	assert.equal(getRepositoryName("https://example.cdn.dev-tools-wroom.com/api/v2"), "example")
	assert.equal(getRepositoryName("https://example.cdn.marketing-tools-wroom.com/api/v2"), "example")
	assert.equal(getRepositoryName("https://example.cdn.platform-wroom.com/api/v2"), "example")
	assert.equal(getRepositoryName("https://example.cdn.wroom.test/api/v2"), "example")
})

test("throws if the input is not a Content API endpoint", async () => {
	assert.throws(
		() => getRepositoryName("https://example.com"),
		/invalid prismic document api endpoint/i,
	)
	assert.throws(() => getRepositoryName("https://example.com"), PrismicError)
})

test("throws if the input is not a valid URL", async () => {
	assert.throws(() => getRepositoryName("example"), /invalid prismic document api endpoint/i)
	assert.throws(() => getRepositoryName("example"), PrismicError)
})
