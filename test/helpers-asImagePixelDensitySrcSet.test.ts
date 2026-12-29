import assert from "node:assert/strict"
import { test } from "node:test"

import type { ImageField } from "@prismicio/client"
import { asImagePixelDensitySrcSet } from "@prismicio/client"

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

test("returns a srcset with default pixel densities", async () => {
	const res = asImagePixelDensitySrcSet(field)
	assert.deepEqual(res, {
		src: field.url,
		srcset: `${field.url}&dpr=1 1x, ` + `${field.url}&dpr=2 2x, ` + `${field.url}&dpr=3 3x`,
	})
})

test("supports custom pixel densities", async () => {
	const res = asImagePixelDensitySrcSet(field, {
		pixelDensities: [2, 4, 6],
	})
	assert.deepEqual(res, {
		src: field.url,
		srcset: `${field.url}&dpr=2 2x, ` + `${field.url}&dpr=4 4x, ` + `${field.url}&dpr=6 6x`,
	})
})

test("supports imgix params", async () => {
	const res = asImagePixelDensitySrcSet(field, { sat: 100 })
	assertSearchParam(res.src, "sat", "100")
	res.srcset.split(", ").forEach((src) => {
		assertSearchParam(src, "sat", "100")
	})
})

test("returns null for empty image field", async () => {
	const res = asImagePixelDensitySrcSet({})
	assert.equal(res, null)
})

test("returns null for null input", async () => {
	const res = asImagePixelDensitySrcSet(null)
	assert.equal(res, null)
})

test("returns null for undefined input", async () => {
	const res = asImagePixelDensitySrcSet(undefined)
	assert.equal(res, null)
})
