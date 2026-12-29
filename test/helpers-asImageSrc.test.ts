import type { ImageField } from "../src"
import { asImageSrc } from "../src"
import { it } from "./it"

const field: ImageField = {
	id: "id",
	edit: {
		x: 0,
		y: 0,
		zoom: 1,
		background: "background",
	},
	url: "https://images.prismic.io/qwerty/image.png?auto=compress%2Cformat",
	alt: null,
	copyright: null,
	dimensions: { width: 400, height: 300 },
}

it("returns the image field URL", async ({ expect }) => {
	const res = asImageSrc(field)
	expect(res).toBe(field.url)
})

it("applies given Imgix URL parameters", async ({ expect }) => {
	const res = asImageSrc(field, { sat: 100 })
	expect(res).toHaveSearchParam("sat", "100")
})

it("converts Imgix URL parameter names and values", async ({ expect }) => {
	const res = asImageSrc(field, { fpX: 0.5, crop: ["top", "left"] })
	expect(res).toHaveSearchParam("fp-x", "0.5")
	expect(res).toHaveSearchParam("crop", "top,left")
})

it("removes undefined Imgix URL parameters", async ({ expect }) => {
	const res = asImageSrc({ ...field, url: "https://example.com/a.png?sat=100" }, { sat: undefined })
	expect(res).toBe("https://example.com/a.png")
})

it("keeps the Imgix signature last", async ({ expect }) => {
	const res = asImageSrc({ ...field, url: "https://example.com/a.png?s=foo" }, { sat: 100 })
	expect(res).toBe("https://example.com/a.png?sat=100&s=foo")
})

it("returns null for empty image field", async ({ expect }) => {
	const res = asImageSrc({})
	expect(res).toBeNull()
})

it("returns null for null input", async ({ expect }) => {
	const res = asImageSrc(null)
	expect(res).toBeNull()
})

it("returns null for undefined input", async ({ expect }) => {
	const res = asImageSrc(undefined)
	expect(res).toBeNull()
})
