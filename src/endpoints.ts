import { fail, getServiceURL, inferRepositoryName, toURL } from "./internal.js"

type HostConfig = { host?: string }
type Endpoint<Path extends string> = {
	<Name extends string>(repositoryName: Name): `https://${Name}.cdn.prismic.io/${Path}`
	(repositoryName: string, config: HostConfig): string
}

const assertName = (name: string) =>
	/** Checks if a string could be a repository name. */
	isRepositoryName(name) || fail(`An invalid Prismic repository name was given: ${name}`)
const endpointAt = (path: string) => (name: string, config?: HostConfig) =>
	assertName(name) && `${getServiceURL(`${name}.cdn`, config?.host || undefined)}/${path}`

/** Checks if a string could be a repository name. */
export const isRepositoryName = (input: string): boolean =>
	/^[a-zA-Z0-9][-a-zA-Z0-9]{2,}[a-zA-Z0-9]$/.test(input)
/** Checks if a string could be a repository's API URL. */
export const isRepositoryEndpoint = (input: string): boolean => !!toURL(input)
/** Returns a repository's API URL from its name. */
export const getRepositoryEndpoint = endpointAt("api/v2") as Endpoint<"api/v2">
/** Returns a repository's GraphQL URL from its name. */
export const getGraphQLEndpoint = endpointAt("graphql") as Endpoint<"graphql">
/** Returns a repository's name from its API URL. */
export const getRepositoryName = (repositoryEndpoint: string): string =>
	inferRepositoryName(repositoryEndpoint) ??
	fail(`An invalid Prismic Document API endpoint was provided: ${repositoryEndpoint}`)

/** Returns the URL of the preview toolbar script to add to your site. */
export function getToolbarSrc(
	repositoryName: string,
	config: HostConfig & { version?: 4 | 5 } = {},
): string {
	assertName(repositoryName)
	const host = config.host || "prismic.io"
	getServiceURL(repositoryName, host)
	const url = new URL("https://static.cdn.prismic.io/prismic.js")
	url.searchParams.set("repo", host === "prismic.io" ? repositoryName : `${repositoryName}.${host}`)
	if (config.version) url.searchParams.set("v", String(config.version))
	return url.toString()
}
