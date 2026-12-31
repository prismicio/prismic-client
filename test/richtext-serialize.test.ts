import assert from "node:assert/strict"
import { test } from "node:test"

import type { RichTextField } from "@prismicio/client"
import type { RichTextFunctionSerializer } from "@prismicio/client/richtext"
import { serialize } from "@prismicio/client/richtext"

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

const serializer: RichTextFunctionSerializer<string> = (type, _node, text, children) => {
	if (type === "paragraph") {
		return `<p data-foo>${children.join("")}</p>`
	} else if (type === "strong") {
		return `<strong data-bar>${children.join("")}</strong>`
	} else if (type === "em") {
		return `<em data-baz>${children.join("")}</em>`
	} else if (type === "span") {
		return text
	}
}

test("converts rich text to a serialized value", () => {
	const res = serialize(field, serializer)
	assert.deepEqual(res, [
		"<p data-foo>foo <strong data-bar>bar</strong></p>",
		"<p data-foo>baz</p>",
	])
})

for (const { name, start, strong } of [
	{ name: "emoji", start: "🦊 ", strong: "🐻" },
	{ name: "Arabic", start: "لوريم ", strong: "إيبسوم" },
	{ name: "Chinese", start: "测试 ", strong: "文本" },
	{ name: "Korean", start: "테스트 ", strong: "텍스트" },
]) {
	test(`supports ${name} characters`, () => {
		const text = start + strong
		const res = serialize(
			[
				{
					type: "paragraph",
					text,
					spans: [{ start: start.length, end: text.length, type: "strong" }],
				},
			],
			serializer,
		)
		assert.deepEqual(res, [`<p data-foo>${start}<strong data-bar>${strong}</strong></p>`])
	})
}

test("handles overlapped styling correctly", () => {
	const field: RichTextField = [
		// Start
		{
			type: "paragraph",
			text: "foo bar",
			spans: [
				{ start: 0, end: 3, type: "em" },
				{ start: 0, end: 7, type: "strong" },
			],
		},
		// Middle
		{
			type: "paragraph",
			text: "foo bar",
			spans: [
				{ start: 2, end: 5, type: "em" },
				{ start: 4, end: 7, type: "strong" },
			],
		},
		// End
		{
			type: "paragraph",
			text: "foo bar",
			spans: [
				{ start: 0, end: 7, type: "strong" },
				{ start: 4, end: 7, type: "em" },
			],
		},
	]
	const res = serialize(field, serializer)
	assert.deepEqual(res, [
		"<p data-foo><strong data-bar><em data-baz>foo</em> bar</strong></p>",
		"<p data-foo>fo<em data-baz>o <strong data-bar>b</strong></em><strong data-bar>ar</strong></p>",
		"<p data-foo><strong data-bar>foo <em data-baz>bar</em></strong></p>",
	])
})

test("handles nested styling", () => {
	const res = serialize(
		[
			{
				type: "paragraph",
				text: "abcdefghij",
				spans: [
					{ start: 1, end: 9, type: "strong" },
					{ start: 2, end: 4, type: "em" },
					{ start: 6, end: 8, type: "em" },
				],
			},
		],
		serializer,
	)
	assert.deepEqual(res, [
		"<p data-foo>a<strong data-bar>b<em data-baz>cd</em>ef<em data-baz>gh</em>i</strong>j</p>",
	])
})

test("splits partly overlapped styling", () => {
	const res = serialize(
		[
			{
				type: "paragraph",
				text: "abcdefgh",
				spans: [
					{ start: 0, end: 4, type: "strong" },
					{ start: 2, end: 6, type: "em" },
					{ start: 6, end: 8, type: "strong" },
				],
			},
		],
		serializer,
	)
	assert.deepEqual(res, [
		"<p data-foo><strong data-bar>ab<em data-baz>cd</em></strong><em data-baz>ef</em><strong data-bar>gh</strong></p>",
	])
})

test("omits nullish serialized values from the result", () => {
	const serializer: RichTextFunctionSerializer<string> = (type, _node, text, children) => {
		if (type === "paragraph") {
			return `<p data-foo>${children.join("")}</p>`
		} else if (type === "strong") {
			return null
		} else if (type === "em") {
			return undefined
		} else if (type === "span") {
			return text
		}
	}

	const res = serialize(field, serializer)
	assert.deepEqual(res, ["<p data-foo>foo </p>", "<p data-foo>baz</p>"])
})

test("supports spans in any order", () => {
	const res = serialize(
		[
			{
				type: "paragraph",
				text: "abcdefgh",
				spans: [
					{ start: 6, end: 8, type: "strong" },
					{ start: 1, end: 2, type: "em" },
					{ start: 0, end: 4, type: "strong" },
				],
			},
			{
				type: "paragraph",
				text: "abcdefgh",
				spans: [
					{ start: 6, end: 7, type: "em" },
					{ start: 2, end: 3, type: "em" },
					{ start: 0, end: 8, type: "strong" },
				],
			},
		],
		serializer,
	)
	assert.deepEqual(res, [
		"<p data-foo><strong data-bar>a<em data-baz>b</em>cd</strong>ef<strong data-bar>gh</strong></p>",
		"<p data-foo><strong data-bar>ab<em data-baz>c</em>def<em data-baz>g</em>h</strong></p>",
	])
})

test("omits nullish serialized values from children and blocks", () => {
	const children: string[][] = []
	const res = serialize<string>(field, (type, node, text, nodeChildren) => {
		if (type === "strong") return null
		if (type === "span") return text
		children.push(nodeChildren)
		return "text" in node && node.text === "baz" ? undefined : type
	})
	assert.deepEqual(children, [["foo "], ["baz"]])
	assert.deepEqual(res, ["paragraph"])
})

test("keeps empty string serialized values", () => {
	assert.deepEqual(
		serialize(field, () => ""),
		["", ""],
	)
})

test("splits styling that overlaps more than one other style", () => {
	const res = serialize<string>(
		[
			{
				type: "paragraph",
				text: "abcdefghij",
				spans: [
					{ start: 0, end: 4, type: "strong" },
					{ start: 1, end: 8, type: "label", data: { label: "foo" } },
					{ start: 2, end: 5, type: "strong" },
					{ start: 3, end: 7, type: "em" },
				],
			},
		],
		(type, node, text, children, key) =>
			type === "label"
				? `<label>${children.join("")}</label>`
				: serializer(type, node, text, children, key),
	)
	assert.deepEqual(res, [
		"<p data-foo><strong data-bar>a<label>b<strong data-bar>c<em data-baz>d</em></strong></label></strong><label><em data-baz><strong data-bar>e</strong>fg</em>h</label>ij</p>",
	])
})

test("supports text with thousands of spans", () => {
	const spans = Array.from({ length: 10_000 }, (_, i) => {
		return { start: i * 2, end: i * 2 + 1, type: "strong" } as const
	})
	const res = serialize([{ type: "paragraph", text: "ab".repeat(10_000), spans }], serializer)
	assert.equal(res[0], `<p data-foo>${"<strong data-bar>a</strong>b".repeat(10_000)}</p>`)
})
