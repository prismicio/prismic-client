import { getGraphQLEndpoint, getRepositoryEndpoint } from "@prismicio/client"

import { expectTypeOf, it } from "./assert.ts"

it("returns a literal type without a host", () => {
	expectTypeOf(
		getRepositoryEndpoint("example"),
	).toEqualTypeOf<"https://example.cdn.prismic.io/api/v2">()
	expectTypeOf(
		getGraphQLEndpoint("example"),
	).toEqualTypeOf<"https://example.cdn.prismic.io/graphql">()
})

it("returns a string with a host", () => {
	expectTypeOf(getRepositoryEndpoint("example", { host: "eu.prismic.io" })).toEqualTypeOf<string>()
	expectTypeOf(getGraphQLEndpoint("example", { host: "eu.prismic.io" })).toEqualTypeOf<string>()
})
