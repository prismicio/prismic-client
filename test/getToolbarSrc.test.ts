import { vi } from "vitest"

import { PrismicError, getToolbarSrc } from "../src"
import { it } from "./it"

it("returns the default URL for the Prismic Toolbar script", async ({ expect }) => {
	const res = getToolbarSrc("example")
	expect(res).toBe("https://static.cdn.prismic.io/prismic.js?repo=example")
})

it("returns a URL for the Prismic Toolbar v5 script with version 5", async ({ expect }) => {
	const res = getToolbarSrc("example", { version: 5 })
	expect(res).toBe("https://static.cdn.prismic.io/prismic.js?repo=example&v=5")
})

it("returns a URL for a repository on the given host", async ({ expect }) => {
	const res = getToolbarSrc("example", { version: 5, host: "eu.prismic.io" })
	expect(res).toBe("https://static.cdn.prismic.io/prismic.js?repo=example.eu.prismic.io&v=5")
	expect(getToolbarSrc("example", { host: "wroom.io" })).toBe(
		"https://static.cdn.prismic.io/prismic.js?repo=example.wroom.io",
	)
	expect(getToolbarSrc("example", { host: "prismic.io" })).toBe(
		"https://static.cdn.prismic.io/prismic.js?repo=example",
	)
})

it("returns a URL on the given script URL", async ({ expect }) => {
	const res = getToolbarSrc("example", { host: "https://prismic.io/prismic-toolbar/pr-42" })
	expect(res).toBe("https://prismic.io/prismic-toolbar/pr-42/prismic.js?repo=example")
})

it("warns in development when host is a URL", async ({ expect }) => {
	vi.stubEnv("NODE_ENV", "development")
	getToolbarSrc("example", { host: "https://prismic.io/prismic-toolbar/pr-42" })
	expect(console.warn).toBeCalledWith(expect.stringMatching(/toolbar-host-is-prismic-host/i))
	vi.unstubAllEnvs()
})

it("throws if an invalid repository name is given", async ({ expect }) => {
	expect(() => getToolbarSrc("this is invalid")).toThrow(/invalid prismic repository name/i)
	expect(() => getToolbarSrc("this is invalid")).toThrow(PrismicError)
})
