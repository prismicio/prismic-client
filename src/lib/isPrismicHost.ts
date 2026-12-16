/** Hosts of the Prismic platforms: production, then staging and local development. */
export const PRISMIC_HOSTS = [
	"prismic.io",
	"wroom.io",
	"dev-tools-wroom.com",
	"marketing-tools-wroom.com",
	"platform-wroom.com",
	"wroom.test",
]

/**
 * Determines if a host belongs to a Prismic platform, such as `"prismic.io"`, `"eu.prismic.io"` or
 * `"wroom.io"`.
 *
 * @param host - A URL host, with an optional port.
 * @returns `true` if `host` is a Prismic platform host or one of its subdomains.
 */
export const isPrismicHost = (host: string): boolean => {
	const hostname = host.replace(/:\d+$/, "").toLowerCase()

	return PRISMIC_HOSTS.some(
		(prismicHost) => hostname === prismicHost || hostname.endsWith(`.${prismicHost}`),
	)
}
