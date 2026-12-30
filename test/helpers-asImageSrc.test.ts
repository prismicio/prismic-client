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

test("returns null for empty image field", () => {
	const res = asImageSrc({})
	assert.equal(res, null)
	assert.equal(asImageSrc(null), null)
	assert.equal(asImageSrc(undefined), null)
})
