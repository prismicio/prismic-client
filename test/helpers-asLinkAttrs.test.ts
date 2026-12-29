import assert from "node:assert/strict"
import { mock, test } from "node:test"

import type { LinkField } from "@prismicio/client"
import { LinkType, asLinkAttrs } from "@prismicio/client"

import { docs } from "./utils.ts"

const docLink: LinkField = {
	id: "XvoFFREAAM0WGBng",
	type: "page",
	tags: [],
	lang: "en-us",
	link_type: LinkType.Document,
	isBroken: false,
}
const docLinkWithURL: LinkField = {
	...docLink,
	url: "/url",
}

test("resolves web link", async () => {
	const res = asLinkAttrs({
		link_type: LinkType.Web,
		url: "https://example.org",
	})
	assert.deepEqual(res, {
		href: "https://example.org",
		target: undefined,
		rel: "noreferrer",
	})
})

test("includes target on web link with target", async () => {
	const res = asLinkAttrs({
		link_type: LinkType.Web,
		url: "https://example.org",
		target: "_blank",
	})
	assert.deepEqual(res, {
		href: "https://example.org",
		target: "_blank",
		rel: "noreferrer",
	})
})

test("resolves media link", async () => {
	const res = asLinkAttrs({
		link_type: LinkType.Media,
		id: "foo",
		name: "foo.jpg",
		kind: "image",
		url: "https://prismic.io/foo.jpg",
		size: "420",
		height: "42",
		width: "42",
	})
	assert.deepEqual(res, {
		href: "https://prismic.io/foo.jpg",
		target: undefined,
		rel: "noreferrer",
	})
})

test("resolves document link with route resolver", async () => {
	const res = asLinkAttrs(docLinkWithURL)
	assert.deepEqual(res, {
		href: docLinkWithURL.url,
		target: undefined,
		rel: undefined,
	})
})

test("resolves document", async () => {
	const res = asLinkAttrs({ ...docs.default, url: "/url" })
	assert.deepEqual(res, {
		href: "/url",
		target: undefined,
		rel: undefined,
	})
})

test("resolves document link with link resolver", async () => {
	const res = asLinkAttrs(docLinkWithURL, { linkResolver: () => "/resolver" })
	assert.deepEqual(res, {
		href: "/resolver",
		target: undefined,
		rel: undefined,
	})
})

test("customizes rel value with config", async () => {
	const relFn = mock.fn(() => "custom")
	const res = asLinkAttrs(
		{
			link_type: LinkType.Web,
			url: "https://example.org",
		},
		{ rel: relFn },
	)
	assert.equal(res.rel, "custom")
	assert.deepEqual(relFn.mock.calls[0].arguments, [
		{
			href: "https://example.org",
			target: undefined,
			isExternal: true,
		},
	])
})

test("returns undefined href for document link without resolver", async () => {
	const res = asLinkAttrs(docLink)
	assert.deepEqual(res, {
		href: undefined,
		target: undefined,
		rel: undefined,
	})
})

test("returns empty object for null input", async () => {
	const res = asLinkAttrs(null)
	assert.deepEqual(res, {})
})

test("returns empty object for undefined input", async () => {
	const res = asLinkAttrs(undefined)
	assert.deepEqual(res, {})
})

test("returns empty object for empty link field", async () => {
	const res = asLinkAttrs({ link_type: LinkType.Any })
	assert.deepEqual(res, {})
})
