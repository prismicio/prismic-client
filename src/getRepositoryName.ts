import { PrismicError } from "./errors.js"
import { PRISMIC_HOSTS } from "./lib/isPrismicHost.js"

/**
 * Get a Prismic repository's name from its standard Prismic Document API or GraphQL endpoint.
 *
 * @param repositoryEndpoint - Prismic Document API endpoint for the repository.
 * @returns The Prismic repository's name.
 * @throws {@link Error} Thrown if an invalid Prismic Document API endpoint is
 * provided.
 */
export const getRepositoryName = (repositoryEndpoint: string): string => {
	try {
		const hostname = new URL(repositoryEndpoint).hostname

		if (PRISMIC_HOSTS.some((host) => hostname.endsWith(host))) {
			return hostname.split(".")[0]
		}
	} catch {}

	throw new PrismicError(
		`An invalid Prismic Document API endpoint was provided: ${repositoryEndpoint}`,
		undefined,
		undefined,
	)
}
