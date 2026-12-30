import { LinkType, isFilled } from "../src"
import { it } from "./it"

it("supports color", async ({ expect }) => {
	expect(isFilled.color("#FF0000")).toBe(true)
	expect(isFilled.color(null)).toBe(false)
	expect(isFilled.color(undefined)).toBe(false)
})

it("supports date", async ({ expect }) => {
	expect(isFilled.date("2023-01-01")).toBe(true)
	expect(isFilled.date(null)).toBe(false)
	expect(isFilled.date(undefined)).toBe(false)
})

it("supports embed", async ({ expect }) => {
	expect(
		isFilled.embed({
			type: "link",
			embed_url: "https://example.org",
			version: "1",
			html: "",
		}),
	).toBe(true)
	expect(isFilled.embed({})).toBe(false)
	expect(isFilled.embed(null)).toBe(false)
	expect(isFilled.embed(undefined)).toBe(false)
})

it("supports geoPoint", async ({ expect }) => {
	expect(isFilled.geoPoint({ latitude: 0, longitude: 0 })).toBe(true)
	expect(isFilled.geoPoint({})).toBe(false)
	expect(isFilled.geoPoint(null)).toBe(false)
	expect(isFilled.geoPoint(undefined)).toBe(false)
})

it("supports group", async ({ expect }) => {
	expect(isFilled.group([{ foo: "bar" }])).toBe(true)
	expect(isFilled.group([])).toBe(false)
	expect(isFilled.group(null)).toBe(false)
	expect(isFilled.group(undefined)).toBe(false)
})

it("supports image", async ({ expect }) => {
	expect(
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
	).toBe(true)
	expect(isFilled.image({})).toBe(false)
	expect(isFilled.image(null)).toBe(false)
	expect(isFilled.image(undefined)).toBe(false)
})

it("supports imageThumbnail", async ({ expect }) => {
	expect(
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
	).toBe(true)
	expect(isFilled.imageThumbnail({})).toBe(false)
	expect(isFilled.imageThumbnail(null)).toBe(false)
	expect(isFilled.imageThumbnail(undefined)).toBe(false)
})

it("supports integration", async ({ expect }) => {
	expect(isFilled.integration({ id: "foo" })).toBe(true)
	expect(isFilled.integration(null)).toBe(false)
	expect(isFilled.integration(undefined)).toBe(false)
	expect(isFilled.integrationField).toBe(isFilled.integration)
	expect(isFilled.integrationFields).toBe(isFilled.integration)
})

it("supports keyText", async ({ expect }) => {
	expect(isFilled.keyText("text")).toBe(true)
	expect(isFilled.keyText("")).toBe(false)
	expect(isFilled.keyText(null)).toBe(false)
	expect(isFilled.keyText(undefined)).toBe(false)
})

it("supports link", async ({ expect }) => {
	expect(
		isFilled.link({
			link_type: LinkType.Web,
			url: "https://example.org",
		}),
	).toBe(true)
	expect(isFilled.link({ link_type: LinkType.Any })).toBe(false)
	expect(isFilled.link(null)).toBe(false)
	expect(isFilled.link(undefined)).toBe(false)
})

it("supports linkToMedia", async ({ expect }) => {
	expect(
		isFilled.linkToMedia({
			link_type: LinkType.Media,
			id: "foo",
			url: "https://example.org",
			name: "name",
			kind: "kind",
			size: "size",
		}),
	).toBe(true)
	expect(isFilled.linkToMedia({ link_type: LinkType.Any })).toBe(false)
	expect(isFilled.linkToMedia(null)).toBe(false)
	expect(isFilled.linkToMedia(undefined)).toBe(false)
})

it("supports number", async ({ expect }) => {
	expect(isFilled.number(42)).toBe(true)
	expect(isFilled.number(null)).toBe(false)
	expect(isFilled.number(undefined)).toBe(false)
})

it("supports richText", async ({ expect }) => {
	expect(isFilled.richText([{ type: "paragraph", text: "text", spans: [] }])).toBe(true)
	expect(isFilled.richText([{ type: "paragraph", text: "", spans: [] }])).toBe(false)
	expect(
		isFilled.richText([
			{ type: "paragraph", text: "", spans: [] },
			{ type: "paragraph", text: "text", spans: [] },
		]),
	).toBe(true)
	expect(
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
	).toBe(true)
	expect(isFilled.richText([])).toBe(false)
	expect(isFilled.richText(null)).toBe(false)
	expect(isFilled.richText(undefined)).toBe(false)
})

it("supports repeatable", async ({ expect }) => {
	const link = { link_type: LinkType.Web, url: "https://example.org", key: "key" }
	expect(isFilled.repeatable([link])).toBe(true)
	expect(isFilled.repeatable([])).toBe(false)
	expect(isFilled.repeatable(null)).toBe(false)
	expect(isFilled.repeatable(undefined)).toBe(false)
})

it("supports contentRelationship", async ({ expect }) => {
	const link = { link_type: LinkType.Document, id: "id", type: "page", tags: [], lang: "en-us" }
	expect(isFilled.contentRelationship(link)).toBe(true)
	expect(isFilled.contentRelationship({ link_type: LinkType.Any })).toBe(false)
	expect(isFilled.contentRelationship(null)).toBe(false)
	expect(isFilled.contentRelationship(undefined)).toBe(false)
})

it("supports select", async ({ expect }) => {
	expect(isFilled.select("option")).toBe(true)
	expect(isFilled.select(null)).toBe(false)
	expect(isFilled.select(undefined)).toBe(false)
})

it("supports sliceZone", async ({ expect }) => {
	expect(
		isFilled.sliceZone([
			{
				id: "id",
				slice_type: "foo",
				slice_label: "label",
				primary: {},
				items: [],
			},
		]),
	).toBe(true)
	expect(isFilled.sliceZone([])).toBe(false)
	expect(isFilled.sliceZone(null)).toBe(false)
	expect(isFilled.sliceZone(undefined)).toBe(false)
})

it("supports table", async ({ expect }) => {
	expect(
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
	).toBe(true)
	expect(isFilled.table(null)).toBe(false)
	expect(isFilled.table(undefined)).toBe(false)
})

it("supports timestamp", async ({ expect }) => {
	expect(isFilled.timestamp("2023-01-01T00:00:00Z")).toBe(true)
	expect(isFilled.timestamp(null)).toBe(false)
	expect(isFilled.timestamp(undefined)).toBe(false)
})

it("supports title", async ({ expect }) => {
	expect(isFilled.title([{ type: "heading1", text: "text", spans: [] }])).toBe(true)
	expect(isFilled.title([{ type: "heading1", text: "", spans: [] }])).toBe(false)
	expect(isFilled.title([])).toBe(false)
	expect(isFilled.title(null)).toBe(false)
	expect(isFilled.title(undefined)).toBe(false)
})
