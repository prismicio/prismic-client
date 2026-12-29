import type { ClientConfig } from "./Client.js"
import { Client } from "./Client.js"
import type { PrismicDocument } from "./types/value/document.js"

/** Type definitions for the `createClient()` function. May be augmented by third-party libraries. */
export interface CreateClient {
	/**
	 * @deprecated Use the repository name and the `host` option instead, such as
	 *   `createClient("my-repo", { host: "eu.prismic.io" })`. To send requests through a proxy, also
	 *   set `documentAPIEndpoint`.
	 */
	<TDocuments extends PrismicDocument>(
		endpoint: `https://${string}` | `http://${string}`,
		options?: ClientConfig,
	): Client<TDocuments>
	<TDocuments extends PrismicDocument>(
		...args: ConstructorParameters<typeof Client>
	): Client<TDocuments>
}

/**
 * Creates a Prismic client that can be used to query content from a repository.
 *
 * @example
 * 	// With a repository name
 * 	createClient("my-repo")
 *
 * 	// With a repository on another Prismic host
 * 	createClient("my-repo", { host: "eu.prismic.io" })
 *
 * @typeParam TDocuments - A union of Prismic page and custom types for the repository.
 * @param repositoryNameOrEndpoint - The Prismic repository name. A full Content API endpoint is
 *   deprecated.
 * @param options - Configuration that determines how content will be queried from the Prismic
 *   repository.
 * @returns A client that can query content from the repository.
 * @see https://prismic.io/docs/technical-reference/prismicio-client/v7
 */
export const createClient: CreateClient = <TDocuments extends PrismicDocument>(
	repositoryNameOrEndpoint: string,
	options?: ClientConfig,
) => new Client<TDocuments>(repositoryNameOrEndpoint, options)
