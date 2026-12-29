import assert from "node:assert/strict"

import type { RichTextField } from "@prismicio/client"
import { asText } from "@prismicio/client/richtext"

import { it } from "./it.ts"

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

it("converts rich text to text", async () => {
	const res = asText(field)
	assert.equal(res, "foo bar baz")
})

it("supports separator configuration", async () => {
	const res = asText(field, "__separator__")
	assert.equal(res, "foo bar__separator__baz")
})
