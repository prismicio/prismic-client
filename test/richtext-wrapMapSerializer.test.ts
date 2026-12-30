import assert from "node:assert/strict"
import { test } from "node:test"

import type { RichTextField } from "@prismicio/client"
import type { RichTextMapSerializer } from "@prismicio/client/richtext"
import { serialize, wrapMapSerializer } from "@prismicio/client/richtext"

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

const serializer: RichTextMapSerializer<string> = {
	paragraph: ({ children }) => `<p data-foo>${children.join("")}</p>`,
	strong: ({ children }) => `<strong data-bar>${children.join("")}</strong>`,
	em: ({ children }) => `<em data-baz>${children.join("")}</em>`,
	span: ({ text }) => text,
}

test("converts a map serializer to a function serializer", () => {
	const res = wrapMapSerializer(serializer)
	const serialized = serialize(field, res)
	assert.deepEqual(serialized, [
		"<p data-foo>foo <strong data-bar>bar</strong></p>",
		"<p data-foo>baz</p>",
	])
})

test("provides the same data as a function serializer", () => {
	const mapCalls: { key: string }[] = []
	const functionCalls: object[] = []
	const strong: RichTextMapSerializer<string>["strong"] = (args) => {
		mapCalls.push(args)

		return ""
	}
	serialize(field, wrapMapSerializer({ ...serializer, strong }))
	serialize(field, (type, node, text, children, key) => {
		if (type === "strong") functionCalls.push({ type, node, text, children, key })

		return type === "span" ? text : ""
	})
	assert.equal(functionCalls.length, 1)
	assert.equal(typeof mapCalls[0].key, "string")
	assert.deepEqual(mapCalls, [{ ...functionCalls[0], key: mapCalls[0].key }])
})

test("supports undefined block types", () => {
	const res = wrapMapSerializer({ ...serializer, strong: undefined })
	const serialized = serialize(field, res)
	assert.deepEqual(serialized, ["<p data-foo>foo </p>", "<p data-foo>baz</p>"])
})

test("ignores empty serializer entries", () => {
	const res = wrapMapSerializer({ ...serializer, strong: false as never })
	assert.deepEqual(serialize(field, res), ["<p data-foo>foo </p>", "<p data-foo>baz</p>"])
})
