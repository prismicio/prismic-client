import { PrismicError, getGraphQLEndpoint } from "../src"
import { it } from "./it"

it("returns GraphQL API CDN URL", async ({ expect }) => {
	const endpoint = getGraphQLEndpoint("example")
	expect(endpoint).toBe("https://example.cdn.prismic.io/graphql")
})

it("returns a URL on the given host", async ({ expect }) => {
	expect(getGraphQLEndpoint("example", { host: "eu.prismic.io" })).toBe(
		"https://example.cdn.eu.prismic.io/graphql",
	)
	expect(getGraphQLEndpoint("example", { host: "wroom.io" })).toBe(
		"https://example.cdn.wroom.io/graphql",
	)
	expect(getGraphQLEndpoint("example", { host: "" })).toBe("https://example.cdn.prismic.io/graphql")
	expect(getGraphQLEndpoint("example", { host: "wroom.test" })).toBe(
		"http://example.cdn.wroom.test/graphql",
	)
})

it("throws if an invalid repository name is given", async ({ expect }) => {
	expect(() => getGraphQLEndpoint("this is invalid")).toThrow(/invalid Prismic repository name/i)
	expect(() => getGraphQLEndpoint("this is invalid")).toThrow(PrismicError)
})
