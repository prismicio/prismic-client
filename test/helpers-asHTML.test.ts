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

test("converts rich text to html", async () => {
	const res = asHTML(field)
	assert.equal(res, "<p>foo <strong>bar</strong> baz</p>")
})

test("supports serializer", async () => {
	const res = asHTML(field, {
		serializer: {
			paragraph: ({ children }) => `<p data-foo>${children}</p>`,
		},
	})
	assert.equal(res, "<p data-foo>foo <strong>bar</strong> baz</p>")
})

test("supports attribute serializer", async () => {
	const res = asHTML(field, {
		serializer: {
			paragraph: { "data-foo": true },
		},
	})
	assert.equal(res, "<p data-foo>foo <strong>bar</strong> baz</p>")
})

test("supports function serializer", async () => {
	const res = asHTML(field, {
		serializer: (type, _node, _text, children) => {
			if (type === "paragraph") {
				return `<p data-foo>${children}</p>`
			}
		},
	})
	assert.equal(res, "<p data-foo>foo <strong>bar</strong> baz</p>")
})

test("escapes external links to prevent XSS", async () => {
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
		res,
		'<p>This is a <a href="https://example.org&quot; onmouseover=&quot;alert(document.cookie);" rel="noopener noreferrer">link</a> with XSS (&quot;)</p>',
	)
})

test("omits target attribute on links without target", async () => {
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

test("includes target attribute on links with target", async () => {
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

test("includes dir attribute on right-to-left languages", async () => {
	const res = asHTML([
		{
			type: "paragraph",
			text: "foo bar baz",
			spans: [{ start: 4, end: 7, type: "strong" }],
			direction: "rtl",
		},
	])
	assert.ok(res.includes('<p dir="rtl"'))
})

test("supports link resolver", async () => {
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

test("returns empty string for empty field", async () => {
	assert.equal(asHTML([]), "")
})

test("returns null for null input", async () => {
	assert.equal(asHTML(null), null)
})

test("returns null for undefined input", async () => {
	assert.equal(asHTML(undefined), null)
})
