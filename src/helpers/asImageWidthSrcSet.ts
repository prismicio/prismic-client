import { buildImgixURL } from "../lib/buildImgixURL.js"
import type { ImgixURLParams } from "../lib/imgixURLParams.js"
import type { ImageFieldImage } from "../types/value/image.js"
import * as isFilled from "./isFilled.js"

/** The default widths used to generate a `srcset` value. */
const DEFAULT_WIDTHS = [640, 828, 1200, 2048, 3840]

/** The return type of `asImageWidthSrcSet()`. */
type AsImageWidthSrcSetReturnType<Field extends ImageFieldImage | null | undefined> =
	Field extends ImageFieldImage<"filled">
		? {
				/** The image field's URL with imgix URL parameters (if given). */
				src: string

				/**
				 * A width-based `srcset` attribute value for the image field with imgix URL parameters (if
				 * given).
				 */
				srcset: string
			}
		: null

/** Configuration for `asImageWidthSrcSet()`. */
type AsImageWidthSrcSetConfig = Omit<ImgixURLParams, "width" | "w" | "height" | "h"> & {
	widths?: "thumbnails" | number[]
}

/**
 * Creates a width-based `srcset` from an image field with optional image transformations via imgix
 * URL parameters.
 *
 * If a `widths` parameter is not given, the following widths (in pixels) will be used by default:
 * 640, 750, 828, 1080, 1200, 1920, 2048, 3840.
 *
 * If the image field contains responsive views, each responsive view can be used as a width in the
 * resulting `srcset` by passing `"thumbnails"` as the `widths` parameter.
 *
 * @example
 * 	const srcset = asImageWidthSrcSet(document.data.photo, {
 * 		widths: [400, 800, 1600],
 * 		sat: -100,
 * 	})
 * 	// => {
 * 	//   src: "https://images.prismic.io/repo/image.png?sat=-100",
 * 	//   srcset: "https://images.prismic.io/repo/image.png?sat=-100&width=400 400w, " +
 * 	//           "https://images.prismic.io/repo/image.png?sat=-100&width=800 800w, " +
 * 	//           "https://images.prismic.io/repo/image.png?sat=-100&width=1600 1600w"
 * 	// }
 *
 * @param field - An image field (or one of its responsive views) from which to get an image URL.
 * @param config - An object of imgix URL API parameters. The `widths` parameter defines the
 *   resulting `srcset` widths. Pass `"thumbnails"` to automatically use the field's responsive
 *   views.
 * @returns A `srcset` attribute value for the image field with imgix URL parameters, or `null` if
 *   the field is empty.
 * @see Learn how to optimize images with imgix: {@link https://prismic.io/docs/fields/image}
 * @see imgix URL parameters reference: {@link https://docs.imgix.com/apis/rendering}
 */
export const asImageWidthSrcSet = <Field extends ImageFieldImage | null | undefined>(
	field: Field,
	config: AsImageWidthSrcSetConfig = {},
): AsImageWidthSrcSetReturnType<Field> => {
	if (field && isFilled.imageThumbnail(field)) {
		// We are using destructuring to omit `widths` from the object
		// we will pass to `buildURL()`.
		// oxlint-disable-next-line prefer-const
		let { widths = DEFAULT_WIDTHS, ...imgixParams } = config
		const {
			url,
			dimensions,
			id: _id,
			alt: _alt,
			copyright: _copyright,
			edit: _edit,
			...responsiveViews
		} = field

		// The Prismic Rest API will always return thumbnail values if
		// the base size is filled.
		const responsiveViewObjects: ImageFieldImage<"filled">[] = Object.values(responsiveViews)

		// If this `asImageWidthSrcSet()` call is configured to use
		// thumbnail widths, but the field does not have thumbnails, we
		// fall back to the default set of widths.
		if (widths === "thumbnails" && responsiveViewObjects.length < 1) {
			widths = DEFAULT_WIDTHS
		}

		const buildCandidate = (url: string, width: number) =>
			`${buildImgixURL(url, { ...imgixParams, w: undefined, h: undefined, height: undefined, width })} ${width}w`

		return {
			src: buildImgixURL(url, imgixParams),
			srcset:
				// By this point, we know `widths` can only be
				// `"thubmanils"` if the field has thumbnails.
				widths === "thumbnails"
					? [
							buildCandidate(url, dimensions.width),
							...responsiveViewObjects.map((thumbnail) =>
								buildCandidate(thumbnail.url, thumbnail.dimensions.width),
							),
						].join(", ")
					: widths.map((width) => buildCandidate(url, width)).join(", "),
		} as AsImageWidthSrcSetReturnType<Field>
	} else {
		return null as AsImageWidthSrcSetReturnType<Field>
	}
}
