type KnownImgixURLParams = {
	/** Width in pixels. Alias of `width`. */
	w?: number
	/** Width in pixels. */
	width?: number
	/** Height in pixels. Alias of `height`. */
	h?: number
	/** Height in pixels. */
	height?: number
	/** Maximum width in pixels. */
	maxW?: number
	/** Maximum height in pixels. */
	maxH?: number
	/** Minimum width in pixels. */
	minW?: number
	/** Minimum height in pixels. */
	minH?: number
	/** Aspect ratio, such as `"16:9"`. */
	ar?: `${number}:${number}`
	/** Device pixel ratio. */
	dpr?: number
	/** How the image fits its target dimensions. */
	fit?: "clamp" | "clip" | "crop" | "facearea" | "fill" | "fillmax" | "max" | "min" | "scale"
	/** Which part of the image to keep when cropping. */
	crop?: ("top" | "bottom" | "left" | "right" | "faces" | "entropy" | "edges" | "focalpoint")[]
	/** Source region to use, as `[x, y, width, height]`. */
	rect?: [
		number | "left" | "center" | "right",
		number | "top" | "middle" | "bottom",
		number,
		number,
	]
	/** Horizontal focal point, from 0 to 1. */
	fpX?: number
	/** Vertical focal point, from 0 to 1. */
	fpY?: number
	/** Focal point zoom. */
	fpZ?: number
	/** How to fill space added by `fit`. */
	fill?: "solid" | "blur" | "gen" | "generative" | "gradient"
	/** Color of space filled by `fill`. */
	fillColor?: string
	/** Background color. */
	bg?: string
	/** Padding in pixels. */
	pad?: number
	/** Output quality, from 0 to 100. */
	q?: number
	/** Output format. */
	fm?:
		| "gif"
		| "jpg"
		| "jp2"
		| "json"
		| "jxr"
		| "pjpg"
		| "mp4"
		| "png"
		| "png8"
		| "png32"
		| "webp"
		| "webm"
		| "blurhash"
		| "avif"
	/** Automatic optimizations. */
	auto?: ("enhance" | "format" | "redeye" | "compress" | "true")[]
	/** Use lossless compression. */
	lossless?: boolean
	/** Orientation. */
	orient?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 90 | 180 | 270
	/** Rotation in degrees. */
	rot?: number
	/** Gaussian blur. */
	blur?: number
	/** Brightness. */
	bri?: number
	/** Contrast. */
	con?: number
	/** Exposure. */
	exp?: number
	/** Gamma. */
	gam?: number
	/** Hue shift. */
	hue?: number
	/** Saturation. `-100` is grayscale. */
	sat?: number
	/** Sharpness. */
	sharp?: number
	/** Vibrance. */
	vib?: number
	/** Sepia tone. */
	sepia?: number
	/** Color of a monochrome effect. */
	monochrome?: string
}

/**
 * Imgix URL parameters. Common parameters are listed for autocomplete. Any other parameter is also
 * accepted, in camel case or as imgix writes it.
 *
 * @see imgix URL parameters reference: {@link https://docs.imgix.com/apis/rendering}
 */
export type ImgixURLParams = KnownImgixURLParams & {
	// `string & {}` keeps the common parameter names in `keyof`. Plain `string` would absorb them.
	[Param in string & {}]?: string | number | boolean | (string | number)[]
}
