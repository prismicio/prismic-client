import { PrismicError } from "../errors.js"

/**
 * Throws if a host has a protocol or path.
 *
 * @throws {@link PrismicError} Thrown if an invalid host is provided.
 */
export const assertHost = (host: string): void => {
	if (!/^[^/\\?#:@%\s]+(:\d+)?$/.test(host)) {
		throw new PrismicError(
			`An invalid Prismic host was given: ${host}. Use a host without a protocol or path, such as "prismic.io" or "eu.prismic.io".`,
			undefined,
			undefined,
		)
	}
}

/**
 * Returns the URL of a Prismic service on a Prismic host. Local hosts use `http`.
 *
 * @example
 * 	getServiceURL("asset-api", "eu.prismic.io")
 * 	// => "https://asset-api.eu.prismic.io"
 *
 * @param subdomain - The service's subdomain on the host.
 * @param host - The Prismic host, such as `"prismic.io"`.
 * @returns The URL of the service, without a trailing slash.
 * @throws {@link PrismicError} Thrown if an invalid host is provided.
 */
export const getServiceURL = (subdomain: string, host: string): string => {
	assertHost(host)
	const protocol = /(^|\.)(test|localhost)(:\d+)?$/.test(host) ? "http" : "https"

	return `${protocol}://${subdomain}.${host}`
}
