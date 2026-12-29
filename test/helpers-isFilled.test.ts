import assert from "node:assert/strict"
import { describe } from "node:test"

import { LinkType, isFilled } from "@prismicio/client"

import { it } from "./it.ts"

describe("color", () => {
	it("returns true for filled value", async () => {
		assert.equal(isFilled.color("#FF0000"), true)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.color(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.color(undefined), false)
	})
})

describe("date", () => {
	it("returns true for filled value", async () => {
		assert.equal(isFilled.date("2023-01-01"), true)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.date(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.date(undefined), false)
	})
})

describe("embed", () => {
	it("returns true for filled value", async () => {
		assert.equal(
			isFilled.embed({
				type: "link",
				embed_url: "https://example.org",
				version: "1",
				html: "",
			}),
			true,
		)
	})

	it("returns false for empty object", async () => {
		assert.equal(isFilled.embed({}), false)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.embed(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.embed(undefined), false)
	})
})

describe("geoPoint", () => {
	it("returns true for filled value", async () => {
		assert.equal(isFilled.geoPoint({ latitude: 0, longitude: 0 }), true)
	})

	it("returns false for empty object", async () => {
		assert.equal(isFilled.geoPoint({}), false)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.geoPoint(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.geoPoint(undefined), false)
	})
})

describe("group", () => {
	it("returns true for non-empty array", async () => {
		assert.equal(isFilled.group([{ foo: "bar" }]), true)
	})

	it("returns false for empty array", async () => {
		assert.equal(isFilled.group([]), false)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.group(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.group(undefined), false)
	})
})

describe("image", () => {
	it("returns true for filled value", async () => {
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
	})

	it("returns false for empty object", async () => {
		assert.equal(isFilled.image({}), false)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.image(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.image(undefined), false)
	})
})

describe("imageThumbnail", () => {
	it("returns true for filled value", async () => {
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
	})

	it("returns false for empty object", async () => {
		assert.equal(isFilled.imageThumbnail({}), false)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.imageThumbnail(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.imageThumbnail(undefined), false)
	})
})

describe("integration", () => {
	it("returns true for filled value", async () => {
		assert.equal(isFilled.integration({ id: "foo" }), true)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.integration(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.integration(undefined), false)
	})

	it("integrationField is alias for integration", async () => {
		assert.equal(isFilled.integrationField, isFilled.integration)
	})

	it("integrationFields is alias for integration", async () => {
		assert.equal(isFilled.integrationFields, isFilled.integration)
	})
})

describe("keyText", () => {
	it("returns true for non-empty string", async () => {
		assert.equal(isFilled.keyText("text"), true)
	})

	it("returns false for empty string", async () => {
		assert.equal(isFilled.keyText(""), false)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.keyText(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.keyText(undefined), false)
	})
})

describe("link", () => {
	it("returns true for filled link", async () => {
		assert.equal(
			isFilled.link({
				link_type: LinkType.Web,
				url: "https://example.org",
			}),
			true,
		)
	})

	it("returns false for empty link", async () => {
		assert.equal(isFilled.link({ link_type: LinkType.Any }), false)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.link(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.link(undefined), false)
	})
})

describe("linkToMedia", () => {
	it("returns true for filled link", async () => {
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
	})

	it("returns false for empty link", async () => {
		assert.equal(isFilled.linkToMedia({ link_type: LinkType.Any }), false)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.linkToMedia(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.linkToMedia(undefined), false)
	})
})

describe("number", () => {
	it("returns true for number", async () => {
		assert.equal(isFilled.number(42), true)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.number(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.number(undefined), false)
	})
})

describe("richText", () => {
	it("returns true for filled content", async () => {
		assert.equal(isFilled.richText([{ type: "paragraph", text: "text", spans: [] }]), true)
	})

	it("returns false for empty paragraph", async () => {
		assert.equal(isFilled.richText([{ type: "paragraph", text: "", spans: [] }]), false)
	})

	it("returns false for empty array", async () => {
		assert.equal(isFilled.richText([]), false)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.richText(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.richText(undefined), false)
	})
})

describe("select", () => {
	it("returns true for filled value", async () => {
		assert.equal(isFilled.select("option"), true)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.select(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.select(undefined), false)
	})
})

describe("sliceZone", () => {
	it("returns true for non-empty array", async () => {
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
	})

	it("returns false for empty array", async () => {
		assert.equal(isFilled.sliceZone([]), false)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.sliceZone(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.sliceZone(undefined), false)
	})
})

describe("table", () => {
	it("returns true for filled table", async () => {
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
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.table(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.table(undefined), false)
	})
})

describe("timestamp", () => {
	it("returns true for filled timestamp", async () => {
		assert.equal(isFilled.timestamp("2023-01-01T00:00:00Z"), true)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.timestamp(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.timestamp(undefined), false)
	})
})

describe("title", () => {
	it("returns true for filled text", async () => {
		assert.equal(isFilled.title([{ type: "heading1", text: "text", spans: [] }]), true)
	})

	it("returns false for empty text", async () => {
		assert.equal(isFilled.title([{ type: "heading1", text: "", spans: [] }]), false)
	})

	it("returns false for empty array", async () => {
		assert.equal(isFilled.title([]), false)
	})

	it("returns false for null", async () => {
		assert.equal(isFilled.title(null), false)
	})

	it("returns false for undefined", async () => {
		assert.equal(isFilled.title(undefined), false)
	})
})
