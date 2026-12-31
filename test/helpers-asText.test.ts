import assert from "node:assert/strict"
import { test } from "node:test"

import type { RichTextField } from "@prismicio/client"
import { asText } from "@prismicio/client"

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

test("supports separator configuration", () => {
	const res = asText(field, { separator: "__separator__" })
	assert.equal(res, "foo bar__separator__baz")
})

test("returns null for null and undefined input", () => {
	assert.equal(asText(null), null)
	assert.equal(asText(undefined), null)
})

test("supports a positional separator", () => {
	assert.equal(asText(field, "__separator__"), "foo bar__separator__baz")
})
