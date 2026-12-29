import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { LinkType, isFilled } from "@prismicio/client"

describe("color", () => {
	test("returns true for filled value", async () => {
		assert.equal(isFilled.color("#FF0000"), true)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.color(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.color(undefined), false)
	})
})

describe("date", () => {
	test("returns true for filled value", async () => {
		assert.equal(isFilled.date("2023-01-01"), true)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.date(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.date(undefined), false)
	})
})

describe("embed", () => {
	test("returns true for filled value", async () => {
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

	test("returns false for empty object", async () => {
		assert.equal(isFilled.embed({}), false)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.embed(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.embed(undefined), false)
	})
})

describe("geoPoint", () => {
	test("returns true for filled value", async () => {
		assert.equal(isFilled.geoPoint({ latitude: 0, longitude: 0 }), true)
	})

	test("returns false for empty object", async () => {
		assert.equal(isFilled.geoPoint({}), false)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.geoPoint(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.geoPoint(undefined), false)
	})
})

describe("group", () => {
	test("returns true for non-empty array", async () => {
		assert.equal(isFilled.group([{ foo: "bar" }]), true)
	})

	test("returns false for empty array", async () => {
		assert.equal(isFilled.group([]), false)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.group(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.group(undefined), false)
	})
})

describe("image", () => {
	test("returns true for filled value", async () => {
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

	test("returns false for empty object", async () => {
		assert.equal(isFilled.image({}), false)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.image(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.image(undefined), false)
	})
})

describe("imageThumbnail", () => {
	test("returns true for filled value", async () => {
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

	test("returns false for empty object", async () => {
		assert.equal(isFilled.imageThumbnail({}), false)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.imageThumbnail(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.imageThumbnail(undefined), false)
	})
})

describe("integration", () => {
	test("returns true for filled value", async () => {
		assert.equal(isFilled.integration({ id: "foo" }), true)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.integration(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.integration(undefined), false)
	})

	test("integrationField is alias for integration", async () => {
		assert.equal(isFilled.integrationField, isFilled.integration)
	})

	test("integrationFields is alias for integration", async () => {
		assert.equal(isFilled.integrationFields, isFilled.integration)
	})
})

describe("keyText", () => {
	test("returns true for non-empty string", async () => {
		assert.equal(isFilled.keyText("text"), true)
	})

	test("returns false for empty string", async () => {
		assert.equal(isFilled.keyText(""), false)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.keyText(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.keyText(undefined), false)
	})
})

describe("link", () => {
	test("returns true for filled link", async () => {
		assert.equal(
			isFilled.link({
				link_type: LinkType.Web,
				url: "https://example.org",
			}),
			true,
		)
	})

	test("returns false for empty link", async () => {
		assert.equal(isFilled.link({ link_type: LinkType.Any }), false)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.link(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.link(undefined), false)
	})
})

describe("linkToMedia", () => {
	test("returns true for filled link", async () => {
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

	test("returns false for empty link", async () => {
		assert.equal(isFilled.linkToMedia({ link_type: LinkType.Any }), false)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.linkToMedia(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.linkToMedia(undefined), false)
	})
})

describe("number", () => {
	test("returns true for number", async () => {
		assert.equal(isFilled.number(42), true)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.number(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.number(undefined), false)
	})
})

describe("richText", () => {
	test("returns true for filled content", async () => {
		assert.equal(isFilled.richText([{ type: "paragraph", text: "text", spans: [] }]), true)
	})

	test("returns false for empty paragraph", async () => {
		assert.equal(isFilled.richText([{ type: "paragraph", text: "", spans: [] }]), false)
	})

	test("returns false for empty array", async () => {
		assert.equal(isFilled.richText([]), false)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.richText(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.richText(undefined), false)
	})
})

describe("select", () => {
	test("returns true for filled value", async () => {
		assert.equal(isFilled.select("option"), true)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.select(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.select(undefined), false)
	})
})

describe("sliceZone", () => {
	test("returns true for non-empty array", async () => {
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

	test("returns false for empty array", async () => {
		assert.equal(isFilled.sliceZone([]), false)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.sliceZone(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.sliceZone(undefined), false)
	})
})

describe("table", () => {
	test("returns true for filled table", async () => {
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

	test("returns false for null", async () => {
		assert.equal(isFilled.table(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.table(undefined), false)
	})
})

describe("timestamp", () => {
	test("returns true for filled timestamp", async () => {
		assert.equal(isFilled.timestamp("2023-01-01T00:00:00Z"), true)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.timestamp(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.timestamp(undefined), false)
	})
})

describe("title", () => {
	test("returns true for filled text", async () => {
		assert.equal(isFilled.title([{ type: "heading1", text: "text", spans: [] }]), true)
	})

	test("returns false for empty text", async () => {
		assert.equal(isFilled.title([{ type: "heading1", text: "", spans: [] }]), false)
	})

	test("returns false for empty array", async () => {
		assert.equal(isFilled.title([]), false)
	})

	test("returns false for null", async () => {
		assert.equal(isFilled.title(null), false)
	})

	test("returns false for undefined", async () => {
		assert.equal(isFilled.title(undefined), false)
	})
})
