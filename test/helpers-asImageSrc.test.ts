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

test("returns the image field URL", async () => {
	const res = asImageSrc(field)
	assert.equal(res, field.url)
})

test("applies given Imgix URL parameters", async () => {
	const res = asImageSrc(field, { sat: 100 })
	assert.equal(new URL(res).searchParams.get("sat"), "100")
})

test("converts Imgix URL parameter names and values", async () => {
	const res = asImageSrc(field, { fpX: 0.5, crop: ["top", "left"] })
	assert.equal(new URL(res).searchParams.get("fp-x"), "0.5")
	assert.equal(new URL(res).searchParams.get("crop"), "top,left")
})

test("removes undefined Imgix URL parameters", async () => {
	const res = asImageSrc({ ...field, url: "https://example.com/a.png?sat=100" }, { sat: undefined })
	assert.equal(res, "https://example.com/a.png")
})

test("keeps the Imgix signature last", async () => {
	const res = asImageSrc({ ...field, url: "https://example.com/a.png?s=foo" }, { sat: 100 })
	assert.equal(res, "https://example.com/a.png?sat=100&s=foo")
})

test("returns null for empty image field", async () => {
	const res = asImageSrc({})
	assert.equal(res, null)
})

test("returns null for null input", async () => {
	const res = asImageSrc(null)
	assert.equal(res, null)
})

test("returns null for undefined input", async () => {
	const res = asImageSrc(undefined)
	assert.equal(res, null)
})
