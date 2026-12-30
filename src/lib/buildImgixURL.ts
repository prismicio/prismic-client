import type { ImgixURLParams } from "./imgixURLParams.js"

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

	const signature = instance.searchParams.get("s")
	if (signature) {
		instance.searchParams.delete("s")
		instance.searchParams.append("s", signature)
	}

	return instance.toString()
}
