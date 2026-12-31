import type { ImageField } from "@prismicio/client"
import { asImagePixelDensitySrcSet, asImageSrc, asImageWidthSrcSet } from "@prismicio/client"

import { it } from "./assert.ts"

declare const field: ImageField

it("supports any imgix parameter", () => {
	const params = { sat: -100, txtFont: "serif", "txt-size": 12 }
	asImageSrc(field, params)
	asImageWidthSrcSet(field, { ...params, widths: [400] })
	asImageWidthSrcSet(field, { ...params, widths: "thumbnails" })
	asImagePixelDensitySrcSet(field, { ...params, pixelDensities: [1, 2] })
})

it("checks the values of common parameters", () => {
	// @ts-expect-error - Invalid `fit` value.
	asImageSrc(field, { fit: "invalid" })
	// @ts-expect-error - Invalid `sat` value.
	asImageWidthSrcSet(field, { sat: "invalid" })
	// @ts-expect-error - Invalid `sat` value.
	asImagePixelDensitySrcSet(field, { sat: "invalid" })
})

it("checks widths and pixel densities", () => {
	// @ts-expect-error - Invalid `widths` value.
	asImageWidthSrcSet(field, { widths: "invalid" })
	// @ts-expect-error - Invalid `pixelDensities` value.
	asImagePixelDensitySrcSet(field, { pixelDensities: "invalid" })
})
