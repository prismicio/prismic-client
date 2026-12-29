import assert from "node:assert/strict"
import { test } from "node:test"

import type { ImageField } from "@prismicio/client"
import { asImageWidthSrcSet } from "@prismicio/client"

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

const fieldWithThumbnails: ImageField<"foo" | "bar"> = {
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
	dimensions: { width: 1000, height: 800 },
	foo: {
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
		dimensions: { width: 500, height: 400 },
	},
	bar: {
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
		dimensions: { width: 250, height: 200 },
	},
}

test("returns a srcset with default widths", async () => {
	const res = asImageWidthSrcSet(field)
	assert.deepEqual(res, {
		src: field.url,
		srcset:
			`${field.url}&width=640 640w, ` +
			`${field.url}&width=828 828w, ` +
			`${field.url}&width=1200 1200w, ` +
			`${field.url}&width=2048 2048w, ` +
			`${field.url}&width=3840 3840w`,
	})
})

test("supports custom widths", async () => {
	const res = asImageWidthSrcSet(field, { widths: [400, 800, 1600] })
	assert.deepEqual(res, {
		src: field.url,
		srcset:
			`${field.url}&width=400 400w, ` +
			`${field.url}&width=800 800w, ` +
			`${field.url}&width=1600 1600w`,
	})
})

test("supports imgix params", async () => {
	const res = asImageWidthSrcSet(field, { sat: 100 })
	assertSearchParam(res.src, "sat", "100")
	res.srcset.split(", ").forEach((src) => {
		assertSearchParam(src, "sat", "100")
	})
})

test("uses responsive views when widths is thumbnails", async () => {
	const res = asImageWidthSrcSet(fieldWithThumbnails, { widths: "thumbnails" })
	assert.deepEqual(res, {
		src: fieldWithThumbnails.url,
		srcset:
			`${fieldWithThumbnails.url}&width=1000 1000w, ` +
			`${fieldWithThumbnails.foo.url}&width=500 500w, ` +
			`${fieldWithThumbnails.bar.url}&width=250 250w`,
	})
})

test("uses default widths when widths is thumbnails but field has no responsive views", async () => {
	const res = asImageWidthSrcSet(field, { widths: "thumbnails" })
	assert.deepEqual(res, {
		src: field.url,
		srcset:
			`${field.url}&width=640 640w, ` +
			`${field.url}&width=828 828w, ` +
			`${field.url}&width=1200 1200w, ` +
			`${field.url}&width=2048 2048w, ` +
			`${field.url}&width=3840 3840w`,
	})
})

test("ignores responsive views when custom widths are provided", async () => {
	const res = asImageWidthSrcSet(fieldWithThumbnails, {
		widths: [400, 800, 1600],
	})
	assert.deepEqual(res, {
		src: fieldWithThumbnails.url,
		srcset:
			`${field.url}&width=400 400w, ` +
			`${field.url}&width=800 800w, ` +
			`${field.url}&width=1600 1600w`,
	})
})

test("returns null for empty image field", async () => {
	const res = asImageWidthSrcSet({})
	assert.equal(res, null)
})

test("returns null for null input", async () => {
	const res = asImageWidthSrcSet(null)
	assert.equal(res, null)
})

test("returns null for undefined input", async () => {
	const res = asImageWidthSrcSet(undefined)
	assert.equal(res, null)
})
