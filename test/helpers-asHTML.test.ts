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

it("converts rich text to html", async ({ expect }) => {
	const res = asHTML(field)
	expect(res).toBe("<p>foo <strong>bar</strong> baz</p>")
})

it("supports every node type", async ({ expect }) => {
	const text = { text: "foo", spans: [] }
	const link = { link_type: "Web", url: "https://example.org" } as const
	const image = {
		type: "image",
		id: "id",
		url: "https://example.org/a.png",
		alt: "alt",
		copyright: "copyright",
		dimensions: { width: 1, height: 1 },
		edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
	} as const
	const img = '<img src="https://example.org/a.png" alt="alt" copyright="copyright" />'
	const res = asHTML([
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
		{
			type: "paragraph",
			text: "foo",
			spans: [{ type: "label", start: 0, end: 3, data: { label: "bar" } }],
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
	])
	expect(res).toBe(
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
			'<p><span class="bar">foo</span></p>',
			`<p class="block-img">${img}</p>`,
			`<p class="block-img"><a href="https://example.org" rel="noopener noreferrer">${img}</a></p>`,
			'<div data-oembed="https://example.org/video" data-oembed-type="video" data-oembed-provider="Example"><iframe></iframe></div>',
		].join(""),
	)
})

it("supports serializer", async ({ expect }) => {
	const res = asHTML(field, {
		serializer: {
			paragraph: ({ children }) => `<p data-foo>${children}</p>`,
		},
	})
	expect(res).toBe("<p data-foo>foo <strong>bar</strong> baz</p>")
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
	expect(res).toBe(
		'<p>This is a <a href="https://example.org&quot; onmouseover=&quot;alert(document.cookie);" rel="noopener noreferrer">link</a> with XSS (&quot;)</p>',
	)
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

it("returns empty string for empty field", async ({ expect }) => {
	expect(asHTML([])).toBe("")
})

it("returns null for null and undefined input", async ({ expect }) => {
	expect(asHTML(null)).toBeNull()
	expect(asHTML(undefined)).toBeNull()
})
