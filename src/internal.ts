import { PrismicError } from "./errors.js"
import * as messages from "./messages.js"
import { version } from "./version.js"

export const PRISMIC_HOSTS = [
	"prismic.io",
	"wroom.io",
	"dev-tools-wroom.com",
	"marketing-tools-wroom.com",
	"platform-wroom.com",
	"wroom.test",
]

export const fail = (message: string): never => {
	throw new PrismicError(message, undefined, undefined)
}
export const seeDocs = (slug: string): string =>
	`For more details, see https://prismic.dev/msg/client/v${version}/${slug}`
export const warn = (slug: string, message: string): void =>
	console.warn(`[@prismicio/client] ${message} ${seeDocs(slug)}`)

export function toURL(input: string): URL | undefined {
	try {
		return new URL(input)
	} catch {
		return undefined
	}
}
export function inferRepositoryName(endpoint: string): string | undefined {
	const hostname = toURL(endpoint)?.hostname ?? ""
	return PRISMIC_HOSTS.some((host) => hostname.endsWith(host)) ? hostname.split(".")[0] : undefined
}

export function getServiceURL(subdomain: string, host = "prismic.io"): string {
	if (!/^[^/\\?#:@%\s]+(:\d+)?$/.test(host)) fail(messages.hostInvalid(host))
	const protocol = /(^|\.)(test|localhost)(:\d+)?$/.test(host) ? "http" : "https"
	return `${protocol}://${subdomain}.${host}`
}
