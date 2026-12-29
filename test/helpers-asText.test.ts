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

test("converts rich text to text", async () => {
	const res = asText(field)
	assert.equal(res, "foo bar baz")
})

test("supports separator configuration", async () => {
	const res = asText(field, { separator: "__separator__" })
	assert.equal(res, "foo bar__separator__baz")
})

test("returns null for null input", async () => {
	assert.equal(asText(null), null)
})

test("returns null for undefined input", async () => {
	assert.equal(asText(undefined), null)
})
