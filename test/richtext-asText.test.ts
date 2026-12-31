import assert from "node:assert/strict"
import { test } from "node:test"

import type { RichTextField } from "@prismicio/client"
import { asText } from "@prismicio/client/richtext"

const field: RichTextField = [
	{
		type: "paragraph",
		text: "foo bar",
		spans: [{ start: 4, end: 7, type: "strong" }],
	},
	{
		type: "paragraph",
		text: "baz",
		spans: [],
	},
]

test("converts rich text to text", () => {
	const res = asText(field)
	assert.equal(res, "foo bar baz")
})

test("skips nodes without text", () => {
	const image = {
		type: "image",
		id: "id",
		url: "https://example.org/a.png",
		alt: "alt",
		copyright: null,
		dimensions: { width: 1, height: 1 },
		edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
	} as const
	assert.equal(asText([field[0], image, field[1]]), "foo bar baz")
})

test("supports separator configuration", () => {
	const res = asText(field, "__separator__")
	assert.equal(res, "foo bar__separator__baz")
})
