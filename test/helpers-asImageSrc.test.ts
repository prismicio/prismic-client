import assert from "node:assert/strict"
import { test } from "node:test"

import type { ImageField } from "@prismicio/client"
import { asImageSrc } from "@prismicio/client"

import { assertSearchParam } from "./assert.ts"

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
	assertSearchParam(res, "sat", "100")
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
