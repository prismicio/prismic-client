import type { RichTextField } from "../src"
import type { RichTextFunctionSerializer } from "../src/richtext"
import { serialize } from "../src/richtext"
import { it } from "./it"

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

it("converts rich text to a serialized value", async ({ expect }) => {
	const res = serialize(field, serializer)
	expect(res).toStrictEqual([
		"<p data-foo>foo <strong data-bar>bar</strong></p>",
		"<p data-foo>baz</p>",
	])
})

it.for([
	{ name: "emoji", start: "🦊 ", strong: "🐻" },
	{ name: "Arabic", start: "لوريم ", strong: "إيبسوم" },
	{ name: "Chinese", start: "测试 ", strong: "文本" },
	{ name: "Korean", start: "테스트 ", strong: "텍스트" },
])("supports $name characters", ({ start, strong }, { expect }) => {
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
	expect(res).toStrictEqual([`<p data-foo>${start}<strong data-bar>${strong}</strong></p>`])
})

it("handles overlapped styling correctly", async ({ expect }) => {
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
	expect(res).toStrictEqual([
		"<p data-foo><strong data-bar><em data-baz>foo</em> bar</strong></p>",
		"<p data-foo>fo<em data-baz>o <strong data-bar>b</strong></em><strong data-bar>ar</strong></p>",
		"<p data-foo><strong data-bar>foo <em data-baz>bar</em></strong></p>",
	])
})

it("handles nested styling", async ({ expect }) => {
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
	expect(res).toStrictEqual([
		"<p data-foo>a<strong data-bar>b<em data-baz>cd</em>ef<em data-baz>gh</em>i</strong>j</p>",
	])
})

it("splits partly overlapped styling", async ({ expect }) => {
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
	expect(res).toStrictEqual([
		"<p data-foo><strong data-bar>ab<em data-baz>cd</em></strong><em data-baz>ef</em><strong data-bar>gh</strong></p>",
	])
})

it("omits nullish serialized values from the result", async ({ expect }) => {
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
	expect(res).toStrictEqual(["<p data-foo>foo </p>", "<p data-foo>baz</p>"])
})
