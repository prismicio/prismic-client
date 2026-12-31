import assert from "node:assert/strict"
import { test } from "node:test"

import type { RichTextField } from "@prismicio/client"
import { asHTML } from "@prismicio/client"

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

function sortAttributes(html: string) {
	return html.replace(/(<\w+)((?: [\w-]+(?:="[^"]*")?)+)/g, (_, tag, attributes) =>
		[tag, ...attributes.match(/[\w-]+(?:="[^"]*")?/g).sort()].join(" "),
	)
}

test("converts rich text to html", () => {
	const res = asHTML(field)
	assert.equal(res, "<p>foo <strong>bar</strong> baz</p>")
})

test("supports every node type", () => {
	const img = '<img src="https://example.org/a.png" alt="alt" copyright="copyright" />'
	assert.equal(
		sortAttributes(asHTML(everyNode)),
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

test("adds custom attributes to every node type", () => {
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
	const tags = [...res.matchAll(/<(\w+)([^>]*)>/g)].filter(
		([, tag, rest]) => !/block-img|\.org"/.test(rest) && tag !== "iframe",
	)
	assert.deepEqual(
		new Set(tags.map(([, tag]) => tag)),
		new Set("h1 h2 h3 h4 h5 h6 p pre strong em li ul ol img div a span".split(" ")),
	)
	for (const [, tag, rest] of tags) {
		assert.ok(rest.includes('data-foo="b&quot;r"'))
		assert.match(rest, / data-baz( |$)/)
		assert.equal(rest.includes("data-qux"), false)
		assert.ok(rest.includes(tag === "span" ? 'class="bar foo"' : 'class="bar"'))
	}
})

test("supports serializer", () => {
	const res = asHTML(field, {
		serializer: {
			paragraph: ({ children }) => `<p data-foo>${children}</p>`,
		},
	})
	assert.equal(res, "<p data-foo>foo <strong>bar</strong> baz</p>")
})

test("uses the default output when a serializer returns nothing", () => {
	const res = asHTML(field, { serializer: { paragraph: () => null } })
	assert.equal(res, "<p>foo <strong>bar</strong> baz</p>")
})

test("gives serializers a unique key for each node", () => {
	const keys: string[] = []
	asHTML(field, {
		serializer: (_type, _node, _text, _children, key) => {
			keys.push(key)

			return null
		},
	})
	assert.equal(
		keys.every((key) => typeof key === "string"),
		true,
	)
	assert.equal(new Set(keys).size, 5)
})

test("supports function serializer", () => {
	const res = asHTML(field, {
		serializer: (type, _node, _text, children) => {
			if (type === "paragraph") {
				return `<p data-foo>${children}</p>`
			}
		},
	})
	assert.equal(res, "<p data-foo>foo <strong>bar</strong> baz</p>")
})

test("escapes external links to prevent XSS", () => {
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
	assert.equal(
		sortAttributes(res),
		sortAttributes(
			'<p>This is a <a href="https://example.org&quot; onmouseover=&quot;alert(document.cookie);" rel="noopener noreferrer">link</a> with XSS (&quot;)</p>',
		),
	)
})

test("escapes text to prevent XSS", () => {
	const text = `<b>"foo" & 'bar'</b>`
	const res = asHTML([
		{ type: "paragraph", text, spans: [] },
		{ type: "preformatted", text, spans: [] },
	])
	const escaped = "&lt;b&gt;&quot;foo&quot; &amp; &#39;bar&#39;&lt;/b&gt;"
	assert.equal(res, `<p>${escaped}</p><pre>${escaped}</pre>`)
})

test("converts line breaks", () => {
	const res = asHTML([{ type: "paragraph", text: "foo\nbar\nbaz", spans: [] }])
	assert.equal(res, "<p>foo<br />bar<br />baz</p>")
})

test("omits target attribute on links without target", () => {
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
	assert.ok(res.includes('href="https://example.org"'))
	assert.equal(res.includes("target="), false)
})

test("includes target attribute on links with target", () => {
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
	assert.ok(res.includes('target="_blank"'))
})

test("includes dir attribute on right-to-left languages", () => {
	const res = asHTML([
		{
			type: "paragraph",
			text: "foo bar baz",
			spans: [{ start: 4, end: 7, type: "strong" }],
			direction: "rtl",
		},
	])
	assert.ok(res.includes('<p dir="rtl"'))
	const ltr = asHTML([{ type: "paragraph", text: "foo", spans: [], direction: "ltr" }])
	assert.equal(ltr, "<p>foo</p>")
})

test("supports link resolver", () => {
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
	assert.ok(res.includes('href="/home"'))
})

test("supports a positional link resolver and serializer", () => {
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
	assert.equal(
		asHTML(field, ({ id }) => `/${id}`),
		'<p><a href="/id">foo</a></p>',
	)
	assert.equal(
		asHTML(field, ({ id }) => `/${id}`, serializer),
		'<p class="bar"><a href="/id">foo</a></p>',
	)
	assert.equal(asHTML(field, null, serializer), '<p class="bar"><a>foo</a></p>')
})

test("returns empty string for empty field", () => {
	assert.equal(asHTML([]), "")
})

test("returns null for null and undefined input", () => {
	assert.equal(asHTML(null), null)
	assert.equal(asHTML(undefined), null)
})

test("groups list items at the start of a field", () => {
	const res = asHTML([
		{ type: "list-item", ...text },
		{ type: "list-item", ...text },
		{ type: "o-list-item", ...text },
		{ type: "paragraph", ...text },
		{ type: "o-list-item", ...text },
	])
	assert.equal(
		res,
		"<ul><li>foo</li><li>foo</li></ul><ol><li>foo</li></ol><p>foo</p><ol><li>foo</li></ol>",
	)
})

test("uses the link resolver when a serializer returns nothing", () => {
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
	const linkResolver = () => "/foo"
	const html = '<p><a href="/foo">foo</a></p>'
	assert.equal(asHTML(field, { linkResolver, serializer: () => null }), html)
	assert.equal(asHTML(field, { linkResolver, serializer: { hyperlink: () => null } }), html)
})

test("does not add image attributes to the image link", () => {
	const res = asHTML([{ ...image, linkTo: link }], { serializer: { image: { class: "bar" } } })
	assert.equal(res.match(/class="bar"/g)?.length, 1)
	assert.match(res, /<img [^>]*class="bar"/)
})

test("leaves embeds without HTML empty", () => {
	const oembed = { type: "link", embed_url: "https://example.org", html: null } as const
	const res = asHTML([
		{ type: "embed", oembed: { ...oembed, version: "1.0", provider_name: "Example" } },
	])
	assert.equal(
		res,
		'<div data-oembed="https://example.org" data-oembed-type="link" data-oembed-provider="Example"></div>',
	)
})

test("ignores empty serializer entries", () => {
	for (const paragraph of [null, false, undefined]) {
		const serializer = { paragraph: paragraph as never }
		assert.equal(asHTML(field, { serializer }), "<p>foo <strong>bar</strong> baz</p>")
	}
})

test("leaves blocks without text empty", () => {
	assert.equal(asHTML([{ type: "paragraph", text: null as never, spans: [] }]), "<p></p>")
})
