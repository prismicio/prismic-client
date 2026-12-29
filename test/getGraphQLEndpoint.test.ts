import assert from "node:assert/strict"

import { PrismicError, getGraphQLEndpoint } from "@prismicio/client"

import { it } from "./it.ts"

it("returns GraphQL API CDN URL", async () => {
	const endpoint = getGraphQLEndpoint("example")
	assert.equal(endpoint, "https://example.cdn.prismic.io/graphql")
})

it("returns a URL on the given host", async () => {
	assert.equal(
		getGraphQLEndpoint("example", { host: "eu.prismic.io" }),
		"https://example.cdn.eu.prismic.io/graphql",
	)
	assert.equal(
		getGraphQLEndpoint("example", { host: "wroom.io" }),
		"https://example.cdn.wroom.io/graphql",
	)
	assert.equal(
		getGraphQLEndpoint("example", { host: "" }),
		"https://example.cdn.prismic.io/graphql",
	)
	assert.equal(
		getGraphQLEndpoint("example", { host: "wroom.test" }),
		"http://example.cdn.wroom.test/graphql",
	)
})

it("throws if an invalid repository name is given", async () => {
	assert.throws(() => getGraphQLEndpoint("this is invalid"), /invalid Prismic repository name/i)
	assert.throws(() => getGraphQLEndpoint("this is invalid"), PrismicError)
})
