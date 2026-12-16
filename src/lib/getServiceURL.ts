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
 */
export const getServiceURL = (subdomain: string, host: string): string => {
	const protocol = /(?:^localhost|\.test)(?::\d+)?$/i.test(host) ? "http" : "https"

	return `${protocol}://${subdomain}.${host}`
}
