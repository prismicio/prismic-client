type SizeParam = "w" | "width" | "h" | "height" | "maxW" | "maxH" | "minW" | "minH" | "dpr" | "pad"
type FocalPointParam = "fpX" | "fpY" | "fpZ"
type AdjustmentParam =
	| "blur"
	| "bri"
	| "con"
	| "exp"
	| "gam"
	| "hue"
	| "sat"
	| "sharp"
	| "vib"
	| "sepia"
	| "rot"
	| "q"
type KnownParams = { [Param in SizeParam | FocalPointParam | AdjustmentParam]?: number } & {
	ar?: `${number}:${number}`
	fit?: "clamp" | "clip" | "crop" | "facearea" | "fill" | "fillmax" | "max" | "min" | "scale"
	crop?: ("top" | "bottom" | "left" | "right" | "faces" | "entropy" | "edges" | "focalpoint")[]
	rect?: [
		x: number | "left" | "center" | "right",
		y: number | "top" | "middle" | "bottom",
		width: number,
		height: number,
	]
	fill?: "solid" | "blur" | "gen" | "generative" | "gradient"
	fillColor?: string
	bg?: string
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
	auto?: ("enhance" | "format" | "redeye" | "compress" | "true")[]
	lossless?: boolean
	orient?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 90 | 180 | 270
	monochrome?: string
}
export type ImgixURLParams = KnownParams & {
	[Param in string & {}]?: string | number | boolean | (string | number)[]
}

export function buildImgixURL(url: string, params: ImgixURLParams): string {
	const result = new URL(url)
	const { searchParams } = result
	for (const [name, value] of Object.entries(params)) {
		const param = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
		if (value === undefined) searchParams.delete(param)
		else searchParams.set(param, String(value))
	}
	const signature = searchParams.get("s")
	if (signature) {
		searchParams.delete("s")
		searchParams.append("s", signature)
	}
	return result.toString()
}
