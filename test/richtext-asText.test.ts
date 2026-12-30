import type { RichTextField } from "../src"
import { asText } from "../src/richtext"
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

it("converts rich text to text", async ({ expect }) => {
	const res = asText(field)
	expect(res).toBe("foo bar baz")
})

it("skips nodes without text", async ({ expect }) => {
	const image = {
		type: "image",
		id: "id",
		url: "https://example.org/a.png",
		alt: "alt",
		copyright: null,
		dimensions: { width: 1, height: 1 },
		edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
	} as const
	expect(asText([field[0], image, field[1]])).toBe("foo bar baz")
})

it("supports separator configuration", async ({ expect }) => {
	const res = asText(field, "__separator__")
	expect(res).toBe("foo bar__separator__baz")
})
