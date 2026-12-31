import assert from "node:assert/strict"
import { test } from "node:test"

import { LinkType, isFilled } from "@prismicio/client"

test("supports color", () => {
	assert.equal(isFilled.color("#FF0000"), true)
	assert.equal(isFilled.color(null), false)
	assert.equal(isFilled.color(undefined), false)
})

test("supports date", () => {
	assert.equal(isFilled.date("2023-01-01"), true)
	assert.equal(isFilled.date(null), false)
	assert.equal(isFilled.date(undefined), false)
})

test("supports embed", () => {
	assert.equal(
		isFilled.embed({
			type: "link",
			embed_url: "https://example.org",
			version: "1",
			html: "",
		}),
		true,
	)
	assert.equal(isFilled.embed({}), false)
	assert.equal(isFilled.embed(null), false)
	assert.equal(isFilled.embed(undefined), false)
})

test("supports geoPoint", () => {
	assert.equal(isFilled.geoPoint({ latitude: 0, longitude: 0 }), true)
	assert.equal(isFilled.geoPoint({}), false)
	assert.equal(isFilled.geoPoint(null), false)
	assert.equal(isFilled.geoPoint(undefined), false)
})

test("supports group", () => {
	assert.equal(isFilled.group([{ foo: "bar" }]), true)
	assert.equal(isFilled.group([]), false)
	assert.equal(isFilled.group(null), false)
	assert.equal(isFilled.group(undefined), false)
})

test("supports image", () => {
	assert.equal(
		isFilled.image({
			id: "id",
			url: "https://example.org/image.jpg",
			alt: null,
			copyright: null,
			dimensions: { width: 1, height: 1 },
			edit: {
				x: 0,
				y: 0,
				zoom: 1,
				background: "background",
			},
		}),
		true,
	)
	assert.equal(isFilled.image({}), false)
	assert.equal(isFilled.image(null), false)
	assert.equal(isFilled.image(undefined), false)
})

test("supports imageThumbnail", () => {
	assert.equal(
		isFilled.imageThumbnail({
			id: "id",
			url: "https://example.org/image.jpg",
			alt: null,
			copyright: null,
			dimensions: { width: 1, height: 1 },
			edit: {
				x: 0,
				y: 0,
				zoom: 1,
				background: "background",
			},
		}),
		true,
	)
	assert.equal(isFilled.imageThumbnail({}), false)
	assert.equal(isFilled.imageThumbnail(null), false)
	assert.equal(isFilled.imageThumbnail(undefined), false)
})

test("supports integration", () => {
	assert.equal(isFilled.integration({ id: "foo" }), true)
	assert.equal(isFilled.integration(null), false)
	assert.equal(isFilled.integration(undefined), false)
	assert.equal(isFilled.integrationField, isFilled.integration)
	assert.equal(isFilled.integrationFields, isFilled.integration)
})

test("supports keyText", () => {
	assert.equal(isFilled.keyText("text"), true)
	assert.equal(isFilled.keyText(""), false)
	assert.equal(isFilled.keyText(null), false)
	assert.equal(isFilled.keyText(undefined), false)
})

test("supports link", () => {
	assert.equal(
		isFilled.link({
			link_type: LinkType.Web,
			url: "https://example.org",
		}),
		true,
	)
	assert.equal(isFilled.link({ link_type: LinkType.Any }), false)
	assert.equal(isFilled.link(null), false)
	assert.equal(isFilled.link(undefined), false)
})

test("supports linkToMedia", () => {
	assert.equal(
		isFilled.linkToMedia({
			link_type: LinkType.Media,
			id: "foo",
			url: "https://example.org",
			name: "name",
			kind: "kind",
			size: "size",
		}),
		true,
	)
	assert.equal(isFilled.linkToMedia({ link_type: LinkType.Any }), false)
	assert.equal(isFilled.linkToMedia(null), false)
	assert.equal(isFilled.linkToMedia(undefined), false)
})

test("supports number", () => {
	assert.equal(isFilled.number(42), true)
	assert.equal(isFilled.number(null), false)
	assert.equal(isFilled.number(undefined), false)
})

test("supports richText", () => {
	assert.equal(isFilled.richText([{ type: "paragraph", text: "text", spans: [] }]), true)
	assert.equal(isFilled.richText([{ type: "paragraph", text: "", spans: [] }]), false)
	assert.equal(
		isFilled.richText([
			{ type: "paragraph", text: "", spans: [] },
			{ type: "paragraph", text: "text", spans: [] },
		]),
		true,
	)
	assert.equal(
		isFilled.richText([
			{
				type: "image",
				id: "id",
				url: "https://example.org/image.png",
				alt: null,
				copyright: null,
				dimensions: { width: 1, height: 1 },
				edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
			},
		]),
		true,
	)
	assert.equal(isFilled.richText([]), false)
	assert.equal(isFilled.richText(null), false)
	assert.equal(isFilled.richText(undefined), false)
})

test("supports repeatable", () => {
	const link = { link_type: LinkType.Web, url: "https://example.org", key: "key" }
	assert.equal(isFilled.repeatable([link]), true)
	assert.equal(isFilled.repeatable([]), false)
	assert.equal(isFilled.repeatable(null), false)
	assert.equal(isFilled.repeatable(undefined), false)
})

test("supports contentRelationship", () => {
	const link = { link_type: LinkType.Document, id: "id", type: "page", tags: [], lang: "en-us" }
	assert.equal(isFilled.contentRelationship(link), true)
	assert.equal(isFilled.contentRelationship({ link_type: LinkType.Any }), false)
	assert.equal(isFilled.contentRelationship(null), false)
	assert.equal(isFilled.contentRelationship(undefined), false)
})

test("supports select", () => {
	assert.equal(isFilled.select("option"), true)
	assert.equal(isFilled.select(null), false)
	assert.equal(isFilled.select(undefined), false)
})

test("supports sliceZone", () => {
	assert.equal(
		isFilled.sliceZone([
			{
				id: "id",
				slice_type: "foo",
				slice_label: "label",
				primary: {},
				items: [],
			},
		]),
		true,
	)
	assert.equal(isFilled.sliceZone([]), false)
	assert.equal(isFilled.sliceZone(null), false)
	assert.equal(isFilled.sliceZone(undefined), false)
})

test("supports table", () => {
	assert.equal(
		isFilled.table({
			body: {
				rows: [
					{
						cells: [
							{
								type: "data",
								content: [{ type: "paragraph", text: "text", spans: [] }],
								key: "key",
							},
						],
						key: "key",
					},
				],
			},
		}),
		true,
	)
	assert.equal(isFilled.table(null), false)
	assert.equal(isFilled.table(undefined), false)
})

test("supports timestamp", () => {
	assert.equal(isFilled.timestamp("2023-01-01T00:00:00Z"), true)
	assert.equal(isFilled.timestamp(null), false)
	assert.equal(isFilled.timestamp(undefined), false)
})

test("supports title", () => {
	assert.equal(isFilled.title([{ type: "heading1", text: "text", spans: [] }]), true)
	assert.equal(isFilled.title([{ type: "heading1", text: "", spans: [] }]), false)
	assert.equal(isFilled.title([]), false)
	assert.equal(isFilled.title(null), false)
	assert.equal(isFilled.title(undefined), false)
})
