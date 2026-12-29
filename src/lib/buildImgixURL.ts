import type { ImgixURLParams } from "./imgixURLParams.js"

/**
 * Applies imgix URL parameters to an image URL.
 *
 * @param url - The image URL. Its existing parameters are kept unless `params` replaces them.
 * @param params - Imgix URL parameters. An `undefined` value removes the parameter from the URL.
 * @returns The image URL with `params` applied.
 * @see imgix URL parameters reference: {@link https://docs.imgix.com/apis/rendering}
 */
export const buildImgixURL = (url: string, params: ImgixURLParams): string => {
	const instance = new URL(url)

	for (const name in params) {
		const value = params[name as keyof typeof params]
		const param = name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)

		if (value === undefined) {
			instance.searchParams.delete(param)
		} else {
			instance.searchParams.set(param, String(value))
		}
	}

	// imgix requires the signature to be the last parameter.
	const signature = instance.searchParams.get("s")
	if (signature) {
		instance.searchParams.delete("s")
		instance.searchParams.append("s", signature)
	}

	return instance.toString()
}
