export const cannotInferName = (endpoint: string): string =>
	`A repository name could not be inferred from the provided endpoint (\`${endpoint}\`). Some methods will be disabled. Create the client using a repository name to prevent this warning.`
export const nameRequired = (endpoint: string): string =>
	`A repository name is required for this method but one could not be inferred from the provided API endpoint (\`${endpoint}\`). To fix this error, provide a repository name when creating the client.`
export const endpointDeprecated = (endpoint: string, repositoryName = "my-repo"): string =>
	`Creating a client with an endpoint (\`${endpoint}\`) is deprecated. Use the repository name instead, such as \`createClient("${repositoryName}")\`, and set the \`host\` option if the repository is not on prismic.io. To send requests through a proxy, also set \`documentAPIEndpoint\`.`
export const endpointsDiffer =
	"Multiple incompatible endpoints were provided. Create the client using a repository name to prevent this error."
export const endpointNotCDN =
	"The client was created with a non-CDN endpoint. Convert it to the CDN endpoint for better performance."
export const endpointNotV2 =
	"@prismicio/client only supports Prismic Rest API V2. Please provide only the repository name to the first createClient() parameter or use the getRepositoryEndpoint() helper to generate a valid Rest API V2 endpoint URL."
export const fetchMissing =
	"A valid fetch implementation was not provided. In environments where fetch is not available, a fetch implementation must be provided via a polyfill or the `fetch` option."
export const hostInvalid = (host: string): string =>
	`An invalid Prismic host was given: ${host}. Use a host without a protocol or path, such as "prismic.io" or "eu.prismic.io".`
export const repositoryNotFound = (endpoint: string): string =>
	`Prismic repository not found. Check that "${endpoint}" is pointing to the correct repository.`
export const refReplaced = (ref: string | null, isExpired: boolean, masterRef: string): string =>
	`[@prismicio/client] The ref (${ref}) was ${isExpired ? "expired" : "invalid"}. Now retrying with the latest master ref (${masterRef}). If you were previewing content, the response will not include draft content.`
export const filtersNotArray = (filters: string): string =>
	`A non-array value was provided to the \`filters\` query parameter (\`${filters}\`). Non-array values are deprecated. Please convert it to an array.`
export const orderingsNotArray =
	"A string value was provided to the `orderings` query parameter. Strings are deprecated. Please convert it to an array of objects."
export const orderingIsString = (field: string, suffix: string): string =>
	`A string value was provided to the \`orderings\` query parameter. Strings are deprecated. Please convert it to the object form: { field: "${field}"${suffix} }.`
