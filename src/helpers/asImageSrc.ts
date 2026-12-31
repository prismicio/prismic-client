import { buildImgixURL } from "../lib/buildImgixURL.js"
import type { ImgixURLParams } from "../lib/imgixURLParams.js"
import type { ImageFieldImage } from "../types/value/image.js"
import { imageThumbnail as isImageThumbnailFilled } from "./isFilled.js"

/** The return type of `asImageSrc()`. */
type AsImageSrcReturnType<Field extends ImageFieldImage | null | undefined> =
	Field extends ImageFieldImage<"filled"> ? string : null

/**
 * Returns the URL of an image field with optional image transformations via imgix URL parameters.
 *
 * @example
 * 	const src = asImageSrc(document.data.photo, { sat: -100 })
 * 	// => "https://images.prismic.io/repo/image.png?sat=-100"
 *
 * @param field - An image field (or one of its responsive views) from which to get an image URL.
 * @param config - An object of imgix URL API parameters to transform the image.
 * @returns The image field's URL with transformations applied, or `null` if the
 * field is empty.
 * @see Learn how to optimize images with imgix: {@link https://prismic.io/docs/fields/image}
 * @see imgix URL parameters reference: {@link https://docs.imgix.com/apis/rendering}
 */
export const asImageSrc = <Field extends ImageFieldImage | null | undefined>(
	field: Field,
	config: ImgixURLParams = {},
): AsImageSrcReturnType<Field> => {
	if (field && isImageThumbnailFilled(field)) {
		return buildImgixURL(field.url, config) as AsImageSrcReturnType<Field>
	} else {
		return null as AsImageSrcReturnType<Field>
	}
}
