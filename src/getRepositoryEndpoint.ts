import { PrismicError } from "./errors.js"
import { isRepositoryName } from "./isRepositoryName.js"
import { getServiceURL } from "./lib/getServiceURL.js"

/**
 * Get a repository's Prismic Content API endpoint.
 *
 * @example
 * 	getRepositoryEndpoint("my-repo")
 * 	// => "https://my-repo.cdn.prismic.io/api/v2"
 *
 * 	getRepositoryEndpoint("my-repo", { host: "eu.prismic.io" })
 * 	// => "https://my-repo.cdn.eu.prismic.io/api/v2"
 *
 * @typeParam RepositoryName - Name of the Prismic repository.
 * @param repositoryName - Name of the repository.
 * @param config - Options that configure the endpoint.
 * @returns The repository's Prismic Content API endpoint.
 * @throws {@link Error} Thrown if an invalid repository name is provided.
 */
export function getRepositoryEndpoint<RepositoryName extends string>(
	repositoryName: RepositoryName,
): `https://${RepositoryName}.cdn.prismic.io/api/v2`
export function getRepositoryEndpoint(
	repositoryName: string,
	config: {
		/** The host of the Prismic platform the repository lives on. Defaults to `"prismic.io"`. */
		host?: string
	},
): string
export function getRepositoryEndpoint(repositoryName: string, config?: { host?: string }): string {
	if (isRepositoryName(repositoryName)) {
		return `${getServiceURL(`${repositoryName}.cdn`, config?.host || "prismic.io")}/api/v2`
	} else {
		throw new PrismicError(
			`An invalid Prismic repository name was given: ${repositoryName}`,
			undefined,
			undefined,
		)
	}
}
