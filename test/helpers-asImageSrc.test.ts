import assert from "node:assert/strict"
import { test } from "node:test"

import type { ImageField } from "@prismicio/client"
import { asImageSrc } from "@prismicio/client"

const field: ImageField = {
	id: "id",
	edit: {
		x: 0,
		y: 0,
		zoom: 1,
		background: "background",
	},
	url: "https://images.prismic.io/qwerty/image.png?auto=compress%2Cformat",
	alt: null,
	copyright: null,
	dimensions: { width: 400, height: 300 },
}

test("returns the image field URL", () => {
	const res = asImageSrc(field)
	assert.equal(res, field.url)
})

test("applies given Imgix URL parameters", () => {
	const res = asImageSrc(field, { sat: 100 })
	assert.equal(new URL(res).searchParams.get("sat"), "100")
})

for (const { name, url, params, expected } of [
	{
		name: "camel case and imgix names",
		params: { fpX: 0.5, "txt-font": "serif" },
		expected: "?fp-x=0.5&txt-font=serif",
	},
	{ name: "arrays", params: { rect: [0, 0, 10, 20] }, expected: "?rect=0%2C0%2C10%2C20" },
	{ name: "replaced params", url: "?w=1&q=2", params: { w: 3 }, expected: "?w=3&q=2" },
	{ name: "removed params", url: "?w=1&q=2", params: { w: undefined }, expected: "?q=2" },
	{ name: "signed URLs", url: "?s=foo", params: { w: 1 }, expected: "?w=1&s=foo" },
] satisfies {
	name: string
	url?: string
	params: Parameters<typeof asImageSrc>[1]
	expected: string
}[]) {
	test(`supports ${name}`, () => {
		const base = "https://images.prismic.io/qwerty/image.png"
		assert.equal(asImageSrc({ ...field, url: base + (url ?? "") }, params), base + expected)
	})
}

test("returns null for empty image field", () => {
	const res = asImageSrc({})
	assert.equal(res, null)
	assert.equal(asImageSrc(null), null)
	assert.equal(asImageSrc(undefined), null)
})
