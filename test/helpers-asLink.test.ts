import assert from "node:assert/strict"
import { test } from "node:test"

import type { LinkField } from "@prismicio/client"
import { LinkType, asLink } from "@prismicio/client"

import { docs } from "./utils.ts"

const docLink: LinkField = {
	id: "XvoFFREAAM0WGBng",
	type: "page",
	tags: [],
	slug: "slug",
	lang: "en-us",
	uid: "foo",
	link_type: LinkType.Document,
	isBroken: false,
}
const docLinkWithURL: LinkField = {
	...docLink,
	uid: "uid",
	url: "url",
}

test("resolves web link", async () => {
	const res = asLink({
		link_type: LinkType.Web,
		url: "https://prismic.io",
	})
	assert.equal(res, "https://prismic.io")
})

test("resolves media link", async () => {
	const res = asLink({
		link_type: LinkType.Media,
		id: "foo",
		name: "foo.jpg",
		kind: "image",
		url: "https://prismic.io/foo.jpg",
		size: "420",
		height: "42",
		width: "42",
	})
	assert.equal(res, "https://prismic.io/foo.jpg")
})

test("resolves document link with route resolver", async () => {
	const res = asLink(docLinkWithURL)
	assert.equal(res, docLinkWithURL.url)
})

test("resolves document with route resolver", async () => {
	const res = asLink(docs.default)
	assert.ok(res)
})

test("supports link resolver", async () => {
	const res = asLink(docLink, { linkResolver: ({ uid }) => `/${uid}` })
	assert.equal(res, "/foo")
})

test("prioritizes link resolver over route resolver", async () => {
	const res = asLink(docLinkWithURL, {
		linkResolver: () => "/link-resolver",
	})
	assert.equal(res, "/link-resolver")
})

test("falls back to route resolver when link resolver returns undefined", async () => {
	const res = asLink(docLinkWithURL, { linkResolver: () => {} })
	assert.equal(res, docLinkWithURL.url)
})

test("falls back to route resolver when link resolver returns null", async () => {
	const res = asLink(docLinkWithURL, { linkResolver: () => null })
	assert.equal(res, docLinkWithURL.url)
})

test("returns null for document link without resolver", async () => {
	const res = asLink(docLink)
	assert.equal(res, null)
})

test("returns null for empty link field", async () => {
	const res = asLink({ link_type: LinkType.Any })
	assert.equal(res, null)
})

test("returns null for null input", async () => {
	const res = asLink(null)
	assert.equal(res, null)
})

test("returns null for undefined input", async () => {
	const res = asLink(undefined)
	assert.equal(res, null)
})
