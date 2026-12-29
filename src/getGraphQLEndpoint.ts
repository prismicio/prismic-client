import { PrismicError } from "./errors.js"
import { isRepositoryName } from "./isRepositoryName.js"
import { getServiceURL } from "./lib/getServiceURL.js"

/**
 * Get a repository's Prismic GraphQL endpoint.
 *
 * @typeParam RepositoryName - Name of the Prismic repository.
 * @param repositoryName - Name of the repository.
 * @param config - Options that configure the endpoint.
 * @returns The repository's Prismic REST API V2 endpoint
 */
export function getGraphQLEndpoint<RepositoryName extends string>(
	repositoryName: RepositoryName,
): `https://${RepositoryName}.cdn.prismic.io/graphql`
export function getGraphQLEndpoint(
	repositoryName: string,
	config: {
		/** The host of the Prismic platform the repository lives on. Defaults to `"prismic.io"`. */
		host?: string
	},
): string
export function getGraphQLEndpoint(repositoryName: string, config?: { host?: string }): string {
	if (isRepositoryName(repositoryName)) {
		return `${getServiceURL(`${repositoryName}.cdn`, config?.host || "prismic.io")}/graphql`
	} else {
		throw new PrismicError(
			`An invalid Prismic repository name was given: ${repositoryName}`,
			undefined,
			undefined,
		)
	}
}
