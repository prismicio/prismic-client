import { PrismicError, getRepositoryEndpoint } from "../src"
import { it } from "./it"

it("returns Content API CDN URL", async ({ expect }) => {
	const endpoint = getRepositoryEndpoint("example")
	expect(endpoint).toBe("https://example.cdn.prismic.io/api/v2")
})

it("returns a URL on the given host", async ({ expect }) => {
	expect(getRepositoryEndpoint("example", { host: "eu.prismic.io" })).toBe(
		"https://example.cdn.eu.prismic.io/api/v2",
	)
	expect(getRepositoryEndpoint("example", { host: "wroom.io" })).toBe(
		"https://example.cdn.wroom.io/api/v2",
	)
	expect(getRepositoryEndpoint("example", { host: "" })).toBe(
		"https://example.cdn.prismic.io/api/v2",
	)
	expect(getRepositoryEndpoint("example", { host: "wroom.test" })).toBe(
		"http://example.cdn.wroom.test/api/v2",
	)
})

it("throws if an invalid repository name is given", async ({ expect }) => {
	expect(() => getRepositoryEndpoint("this is invalid")).toThrow(/invalid Prismic repository name/i)
	expect(() => getRepositoryEndpoint("this is invalid")).toThrow(PrismicError)
})
