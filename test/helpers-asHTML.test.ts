import type { RichTextField } from "../src"
import { asHTML } from "../src"
import { it } from "./it"

const field: RichTextField = [
	{
		type: "paragraph",
		text: "foo bar baz",
		spans: [{ start: 4, end: 7, type: "strong" }],
	},
]

const text = { text: "foo", spans: [] }
const link = { link_type: "Web", url: "https://example.org" } as const
const media = {
	link_type: "Media",
	id: "id",
	url: "https://example.org/a.pdf",
	name: "a.pdf",
	kind: "document",
	size: "1",
} as const
const image = {
	type: "image",
	id: "id",
	url: "https://example.org/a.png",
	alt: "alt",
	copyright: "copyright",
	dimensions: { width: 1, height: 1 },
	edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
} as const
const everyNode: RichTextField = [
	{ type: "heading1", ...text },
	{ type: "heading2", ...text },
	{ type: "heading3", ...text },
	{ type: "heading4", ...text },
	{ type: "heading5", ...text },
	{ type: "heading6", ...text },
	{ type: "preformatted", ...text },
	{ type: "list-item", ...text },
	{ type: "list-item", ...text },
	{ type: "o-list-item", ...text },
	{ type: "o-list-item", ...text },
	{ type: "paragraph", text: "foo", spans: [{ type: "em", start: 0, end: 3 }] },
	{ type: "paragraph", text: "foo", spans: [{ type: "strong", start: 0, end: 3 }] },
	{
		type: "paragraph",
		text: "foo",
		spans: [{ type: "label", start: 0, end: 3, data: { label: "foo" } }],
	},
	image,
	{ ...image, linkTo: link },
	{
		type: "embed",
		oembed: {
			type: "video",
			embed_url: "https://example.org/video",
			provider_name: "Example",
			version: "1.0",
			html: "<iframe></iframe>",
			width: 1,
			height: 1,
		},
	},
	{
		type: "paragraph",
		text: "foo",
		spans: [{ type: "hyperlink", start: 0, end: 3, data: media }],
	},
]

// Attribute order has no meaning in HTML.
function sortAttributes(html: string) {
	return html.replace(/(<\w+)((?: [\w-]+(?:="[^"]*")?)+)/g, (_, tag, attributes) =>
		[tag, ...attributes.match(/[\w-]+(?:="[^"]*")?/g).sort()].join(" "),
	)
}

it("converts rich text to html", async ({ expect }) => {
	const res = asHTML(field)
	expect(res).toBe("<p>foo <strong>bar</strong> baz</p>")
})

it("supports every node type", async ({ expect }) => {
	const img = '<img src="https://example.org/a.png" alt="alt" copyright="copyright" />'
	expect(sortAttributes(asHTML(everyNode))).toBe(
		sortAttributes(
			[
				"<h1>foo</h1>",
				"<h2>foo</h2>",
				"<h3>foo</h3>",
				"<h4>foo</h4>",
				"<h5>foo</h5>",
				"<h6>foo</h6>",
				"<pre>foo</pre>",
				"<ul><li>foo</li><li>foo</li></ul>",
				"<ol><li>foo</li><li>foo</li></ol>",
				"<p><em>foo</em></p>",
				"<p><strong>foo</strong></p>",
				'<p><span class="foo">foo</span></p>',
				`<p class="block-img">${img}</p>`,
				`<p class="block-img"><a href="https://example.org" rel="noopener noreferrer">${img}</a></p>`,
				'<div data-oembed="https://example.org/video" data-oembed-type="video" data-oembed-provider="Example"><iframe></iframe></div>',
				'<p><a href="https://example.org/a.pdf">foo</a></p>',
			].join(""),
		),
	)
})

it("adds custom attributes to every node type", async ({ expect }) => {
	const attributes = { class: "bar", "data-foo": 'b"r', "data-baz": true, "data-qux": null }
	const res = asHTML(everyNode, {
		serializer: {
			heading1: attributes,
			heading2: attributes,
			heading3: attributes,
			heading4: attributes,
			heading5: attributes,
			heading6: attributes,
			paragraph: attributes,
			preformatted: attributes,
			strong: attributes,
			em: attributes,
			listItem: attributes,
			oListItem: attributes,
			list: attributes,
			oList: attributes,
			image: attributes,
			embed: attributes,
			hyperlink: attributes,
			label: attributes,
		},
	})
	const tags = [...res.matchAll(/<(\w+)([^>]*)>/g)]
		// Custom attributes don't apply to an image's wrapper or link, or to embedded HTML.
		.filter(([, tag, rest]) => !/block-img|\.org"/.test(rest) && tag !== "iframe")
	expect(new Set(tags.map(([, tag]) => tag))).toEqual(
		new Set("h1 h2 h3 h4 h5 h6 p pre strong em li ul ol img div a span".split(" ")),
	)
	for (const [, tag, rest] of tags) {
		expect(rest).toContain('data-foo="b&quot;r"')
		expect(rest).toMatch(/ data-baz( |$)/)
		expect(rest).not.toContain("data-qux")
		expect(rest).toContain(tag === "span" ? 'class="bar foo"' : 'class="bar"')
	}
})

it("supports serializer", async ({ expect }) => {
	const res = asHTML(field, {
		serializer: {
			paragraph: ({ children }) => `<p data-foo>${children}</p>`,
		},
	})
	expect(res).toBe("<p data-foo>foo <strong>bar</strong> baz</p>")
})

it("uses the default output when a serializer returns nothing", async ({ expect }) => {
	const res = asHTML(field, { serializer: { paragraph: () => null } })
	expect(res).toBe("<p>foo <strong>bar</strong> baz</p>")
})

it("gives serializers a unique key for each node", async ({ expect }) => {
	const keys: string[] = []
	asHTML(field, {
		serializer: (_type, _node, _text, _children, key) => {
			keys.push(key)

			return null
		},
	})
	expect(keys.every((key) => typeof key === "string")).toBe(true)
	expect(new Set(keys).size).toBe(5)
})

it("supports attribute serializer", async ({ expect }) => {
	const res = asHTML(field, {
		serializer: {
			paragraph: { "data-foo": true },
		},
	})
	expect(res).toBe("<p data-foo>foo <strong>bar</strong> baz</p>")
})

it("supports function serializer", async ({ expect }) => {
	const res = asHTML(field, {
		serializer: (type, _node, _text, children) => {
			if (type === "paragraph") {
				return `<p data-foo>${children}</p>`
			}
		},
	})
	expect(res).toBe("<p data-foo>foo <strong>bar</strong> baz</p>")
})

it("escapes external links to prevent XSS", async ({ expect }) => {
	const res = asHTML([
		{
			type: "paragraph",
			text: 'This is a link with XSS (")',
			spans: [
				{
					start: 10,
					end: 14,
					type: "hyperlink",
					data: {
						link_type: "Web",
						url: 'https://example.org" onmouseover="alert(document.cookie);',
					},
				},
			],
		},
	])
	expect(sortAttributes(res)).toBe(
		sortAttributes(
			'<p>This is a <a href="https://example.org&quot; onmouseover=&quot;alert(document.cookie);" rel="noopener noreferrer">link</a> with XSS (&quot;)</p>',
		),
	)
})

it("escapes text to prevent XSS", async ({ expect }) => {
	const text = `<b>"foo" & 'bar'</b>`
	const res = asHTML([
		{ type: "paragraph", text, spans: [] },
		{ type: "preformatted", text, spans: [] },
	])
	const escaped = "&lt;b&gt;&quot;foo&quot; &amp; &#39;bar&#39;&lt;/b&gt;"
	expect(res).toBe(`<p>${escaped}</p><pre>${escaped}</pre>`)
})

it("converts line breaks", async ({ expect }) => {
	const res = asHTML([{ type: "paragraph", text: "foo\nbar\nbaz", spans: [] }])
	expect(res).toBe("<p>foo<br />bar<br />baz</p>")
})

it("omits target attribute on links without target", async ({ expect }) => {
	const res = asHTML([
		{
			type: "paragraph",
			text: "link",
			spans: [
				{
					type: "hyperlink",
					start: 0,
					end: 4,
					data: {
						link_type: "Web",
						url: "https://example.org",
					},
				},
			],
		},
	])
	expect(res).toContain('href="https://example.org"')
	expect(res).not.toContain("target=")
})

it("includes target attribute on links with target", async ({ expect }) => {
	const res = asHTML([
		{
			type: "paragraph",
			text: "link",
			spans: [
				{
					type: "hyperlink",
					start: 0,
					end: 4,
					data: {
						link_type: "Web",
						url: "https://example.org",
						target: "_blank",
					},
				},
			],
		},
	])
	expect(res).toContain('target="_blank"')
})

it("includes dir attribute on right-to-left languages", async ({ expect }) => {
	const res = asHTML([
		{
			type: "paragraph",
			text: "foo bar baz",
			spans: [{ start: 4, end: 7, type: "strong" }],
			direction: "rtl",
		},
	])
	expect(res).toContain('<p dir="rtl"')
	const ltr = asHTML([{ type: "paragraph", text: "foo", spans: [], direction: "ltr" }])
	expect(ltr).toBe("<p>foo</p>")
})

it("supports link resolver", async ({ expect }) => {
	const res = asHTML(
		[
			{
				type: "paragraph",
				text: "link",
				spans: [
					{
						type: "hyperlink",
						start: 0,
						end: 4,
						data: {
							link_type: "Document",
							id: "id",
							type: "page",
							tags: ["tag"],
							lang: "en-us",
							uid: "home",
							isBroken: false,
						},
					},
				],
			},
		],
		{ linkResolver: ({ uid }) => `/${uid}` },
	)
	expect(res).toContain('href="/home"')
})

// TODO: Remove when positional arguments are no longer supported.
it("supports a positional link resolver and serializer", async ({ expect }) => {
	const field: RichTextField = [
		{
			type: "paragraph",
			text: "foo",
			spans: [
				{
					type: "hyperlink",
					start: 0,
					end: 3,
					data: { link_type: "Document", id: "id", type: "page", tags: [], lang: "en-us" },
				},
			],
		},
	]
	const serializer = { paragraph: { class: "bar" } }
	expect(asHTML(field, ({ id }) => `/${id}`)).toBe('<p><a href="/id">foo</a></p>')
	expect(asHTML(field, ({ id }) => `/${id}`, serializer)).toBe(
		'<p class="bar"><a href="/id">foo</a></p>',
	)
	expect(asHTML(field, null, serializer)).toBe('<p class="bar"><a>foo</a></p>')
})

it("returns empty string for empty field", async ({ expect }) => {
	expect(asHTML([])).toBe("")
})

it("returns null for null and undefined input", async ({ expect }) => {
	expect(asHTML(null)).toBeNull()
	expect(asHTML(undefined)).toBeNull()
})

it("uses the default serializer for undefined serializers", ({ expect }) => {
	const field: RichTextField = [{ type: "paragraph", text: "foo", spans: [] }]
	expect(asHTML(field, { serializer: { paragraph: undefined } })).toBe("<p>foo</p>")
})
