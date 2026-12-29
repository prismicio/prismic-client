import assert from "node:assert/strict"

import type { RichTextField } from "@prismicio/client"
import { composeSerializers, serialize } from "@prismicio/client/richtext"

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

it("composes multiple serializers", async () => {
	const res = composeSerializers(
		(type, _node, text, children, _key) => {
			if (type === "paragraph") {
				return `<p data-foo>${children.join("")}</p>`
			} else if (type === "span") {
				return text
			}
		},
		(type, _node, _text, children, _key) => {
			if (type === "strong") {
				return `<strong data-bar>${children.join("")}</strong>`
			}
		},
	)
	const serialized = serialize(field, res)
	assert.deepEqual(serialized, [
		"<p data-foo>foo <strong data-bar>bar</strong></p>",
		"<p data-foo>baz</p>",
	])
})

it("ignores undefined serializers", async () => {
	const res = composeSerializers(undefined, (type, _node, text, children, _key) => {
		if (type === "paragraph") {
			return `<p data-foo>${children.join("")}</p>`
		} else if (type === "strong") {
			return `<strong data-bar>${children.join("")}</strong>`
		} else if (type === "span") {
			return text
		}
	})
	const serialized = serialize(field, res)
	assert.deepEqual(serialized, [
		"<p data-foo>foo <strong data-bar>bar</strong></p>",
		"<p data-foo>baz</p>",
	])
})
