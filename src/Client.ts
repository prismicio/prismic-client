import { getRepositoryEndpoint, isRepositoryEndpoint } from "./endpoints.js"
import * as errors from "./errors.js"
import { type LinkResolverFunction, asLink } from "./helpers.js"
import { PRISMIC_HOSTS, fail, getServiceURL } from "./internal.js"
import { inferRepositoryName, seeDocs, warn } from "./internal.js"
import { type BuildQueryURLArgs, buildQueryURL, filter } from "./query.js"
import { type FetchLike, type FetchParams, type Reply, type RequestInitLike } from "./send.js"
import { type AbortSignalLike, send, wait } from "./send.js"
import type { PrismicDocument, Query, Ref, Repository } from "./types.js"

export const cookie = {
	preview: "io.prismic.preview",
	previewSession: "io.prismic.previewSession",
} as const

const REPOSITORY_CACHE_TTL = 5000
const MAX_ATTEMPTS = 3

type ExtractDocumentType<TDocuments extends PrismicDocument, TType extends TDocuments["type"]> =
	Extract<TDocuments, { type: TType }> extends never
		? TDocuments
		: Extract<TDocuments, { type: TType }>
type Params = Partial<BuildQueryURLArgs> & FetchParams
type AllParams = Omit<Params, "page"> & { limit?: number }
type RepositoryParams = Pick<Params, "accessToken"> & FetchParams
type GetRef = (params?: RepositoryParams) => string | undefined | Promise<string | undefined>

export type HttpRequestLike =
	| { headers?: { get(name: string): string | null }; url?: string }
	| { headers?: { cookie?: string }; query?: Record<string, unknown> }
export type ClientConfig = {
	host?: string
	documentAPIEndpoint?: string
	accessToken?: string
	ref?: string | GetRef
	routes?: NonNullable<BuildQueryURLArgs["routes"]>
	brokenRoute?: string
	defaultParams?: Omit<
		BuildQueryURLArgs,
		"ref" | "integrationFieldsRef" | "accessToken" | "routes" | "brokenRoute"
	>
	fetch?: FetchLike
	fetchOptions?: RequestInitLike
}

let lastWarning = { text: "", at: 0 }

const where = <T extends { filters?: string | string[] }>(
	params: T | undefined,
	...filters: string[]
) => ({ ...params, filters: [params?.filters || [], filters].flat() })
const typeIs = (type: string) => filter.at("document.type", type)

async function findRef(refs: Promise<Ref[]>, kind: string, key: "id" | "label", value: string) {
	const ref = (await refs).find((ref) => ref[key] === value)
	return ref ?? fail(`${kind} with ${key === "id" ? "ID" : key} "${value}" could not be found.`)
}

export class Client<TDocuments extends PrismicDocument = PrismicDocument> {
	host: string
	accessToken?: string
	routes?: ClientConfig["routes"]
	brokenRoute?: string
	defaultParams?: Omit<BuildQueryURLArgs, "ref" | "integrationFieldsRef" | "accessToken" | "routes">
	fetchFn: FetchLike
	fetchOptions: RequestInitLike

	#repositoryName?: string
	#documentAPIEndpoint?: string
	#getRef?: GetRef
	#autoPreviews = true
	#request?: HttpRequestLike
	#repository?: { value: Repository; expiresAt: number }

	constructor(repositoryNameOrEndpoint: string, config: ClientConfig = {}) {
		const input = repositoryNameOrEndpoint
		const isEndpoint = isRepositoryEndpoint(input)
		const isDevelopment = process.env.NODE_ENV === "development"
		const { fetch = globalThis.fetch?.bind(globalThis) } = config
		this.#repositoryName = isEndpoint ? inferRepositoryName(input) : input
		this.#documentAPIEndpoint = config.documentAPIEndpoint || (isEndpoint ? input : undefined)
		this.host = config.host || "prismic.io"
		this.accessToken = config.accessToken
		this.routes = config.routes
		this.brokenRoute = config.brokenRoute
		this.defaultParams = config.defaultParams
		this.fetchOptions = config.fetchOptions ?? {}
		this.fetchFn = fetch
		this.graphQLFetch = this.graphQLFetch.bind(this)
		if (config.ref) this.queryContentFromRef(config.ref)

		const nameSlug = "prefer-repository-name"
		if (isEndpoint && !this.#repositoryName) {
			warn(
				nameSlug,
				`A repository name could not be inferred from the provided endpoint (\`${input}\`). Some methods will be disabled. Create the client using a repository name to prevent this warning.`,
			)
		}
		getServiceURL("cdn", this.host)
		if (!fetch) {
			fail(
				"A valid fetch implementation was not provided. In environments where fetch is not available, a fetch implementation must be provided via a polyfill or the `fetch` option.",
			)
		}
		if (typeof fetch !== "function") fail(`fetch must be a function, but received: ${typeof fetch}`)
		const endpoint = this.documentAPIEndpoint
		if (!isRepositoryEndpoint(endpoint)) fail(`documentAPIEndpoint is not a valid URL: ${endpoint}`)
		if (isDevelopment && isEndpoint) {
			warn(
				nameSlug,
				`Creating a client with an endpoint (\`${input}\`) is deprecated. Use the repository name instead, such as \`createClient("${this.#repositoryName ?? "my-repo"}")\`, and set the \`host\` option if the repository is not on prismic.io. To send requests through a proxy, also set \`documentAPIEndpoint\`.`,
			)
		}
		if (isEndpoint && endpoint !== input) {
			warn(
				nameSlug,
				"Multiple incompatible endpoints were provided. Create the client using a repository name to prevent this error.",
			)
		}
		if (!isDevelopment) return
		if (/\.prismic\.io\/(?!api\/v2\/?)/i.test(endpoint)) {
			fail(
				"@prismicio/client only supports Prismic Rest API V2. Please provide only the repository name to the first createClient() parameter or use the getRepositoryEndpoint() helper to generate a valid Rest API V2 endpoint URL.",
			)
		}
		const { hostname } = new URL(endpoint)
		const isPrismic = PRISMIC_HOSTS.some((host) => `.${hostname}`.endsWith(`.${host}`))
		if (isPrismic && !/^[^.]+\.cdn\./.test(hostname)) {
			warn(
				"endpoint-must-use-cdn",
				"The client was created with a non-CDN endpoint. Convert it to the CDN endpoint for better performance.",
			)
		}
	}

	set repositoryName(value: string) {
		this.#repositoryName = value
	}
	get repositoryName(): string {
		if (this.#repositoryName) return this.#repositoryName
		const message = `A repository name is required for this method but one could not be inferred from the provided API endpoint (\`${this.documentAPIEndpoint}\`). To fix this error, provide a repository name when creating the client.`
		return fail(`${message} ${seeDocs("prefer-repository-name")}`)
	}
	set documentAPIEndpoint(value: string) {
		this.#documentAPIEndpoint = value
	}
	get documentAPIEndpoint(): string {
		return (
			this.#documentAPIEndpoint ??
			getRepositoryEndpoint(this.#repositoryName ?? "", { host: this.host })
		)
	}
	/** @deprecated Replace with `documentAPIEndpoint`. */
	set endpoint(value: string) {
		this.documentAPIEndpoint = value
	}
	/** @deprecated Replace with `documentAPIEndpoint`. */
	get endpoint(): string {
		return this.documentAPIEndpoint
	}

	/** Shows draft content to editors during previews. */
	enableAutoPreviews(): void {
		this.#autoPreviews = true
	}
	/** Shows draft content to editors during previews on a server. */
	enableAutoPreviewsFromReq(request: HttpRequestLike): void {
		this.#autoPreviews = true
		this.#request = request
	}
	/** Stops showing draft content during previews. */
	disableAutoPreviews(): void {
		this.#autoPreviews = false
		this.#request = undefined
	}

	/**
	 * Fetches a page of documents matching any query.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#get}
	 */
	async get<T extends TDocuments>(params?: Params): Promise<Query<T>> {
		return (await this.#query(params)).json()
	}
	/**
	 * Fetches the first document matching any query.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getfirst}
	 */
	async getFirst<T extends TDocuments>(params?: Params): Promise<T> {
		const isPaged = params?.page || params?.pageSize
		const reply = await this.#query(isPaged ? params : { ...params, pageSize: 1 })
		const [document] = reply.json().results
		if (document) return document
		throw new errors.NotFoundError("No documents were returned", reply.url, undefined)
	}
	/** Fetches every document matching any query. */
	async dangerouslyGetAll<T extends TDocuments>(params: AllParams = {}): Promise<T[]> {
		const { limit = Infinity, ...rest } = params
		const pageSize = Math.min(limit, rest.pageSize || this.defaultParams?.pageSize || 100)
		const documents: T[] = []
		let page: number | undefined
		while (documents.length < limit) {
			const reply = await this.#query({ ...rest, pageSize, page })
			const result = reply.json()
			documents.push(...result.results)
			if (!result.next_page || documents.length >= limit) break
			page = result.page + 1
			const isCached =
				reply.headers.get("x-cache")?.startsWith("Hit") ||
				Date.parse(reply.headers.get("date") ?? "") < Date.now() - 5000
			if (!isCached) await wait(500)
		}
		return documents.slice(0, limit)
	}

	/**
	 * Fetches a document when you know its ID.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getbyid}
	 */
	async getByID<T extends TDocuments>(id: string, params?: Params): Promise<T> {
		return this.getFirst(where(params, filter.at("document.id", id)))
	}
	/**
	 * Fetches a page of documents when you know their IDs.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getbyids}
	 */
	async getByIDs<T extends TDocuments>(ids: string[], params?: Params): Promise<Query<T>> {
		return this.get(where(params, filter.in("document.id", ids)))
	}
	/**
	 * Fetches every document in a list of IDs.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getallbyids}
	 */
	async getAllByIDs<T extends TDocuments>(ids: string[], params?: AllParams): Promise<T[]> {
		return this.dangerouslyGetAll(where(params, filter.in("document.id", ids)))
	}
	/**
	 * Fetches the document for a page's URL.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getbyuid}
	 */
	async getByUID<T extends TDocuments, K extends T["type"] = T["type"]>(
		type: K,
		uid: string,
		params?: Params,
	): Promise<ExtractDocumentType<T, K>> {
		return this.getFirst(where(params, typeIs(type), filter.at(`my.${type}.uid`, uid)))
	}
	/**
	 * Fetches a page of documents when you know their UIDs.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getbyuids}
	 */
	async getByUIDs<T extends TDocuments, K extends T["type"] = T["type"]>(
		type: K,
		uids: string[],
		params?: Params,
	): Promise<Query<ExtractDocumentType<T, K>>> {
		return this.get(where(params, typeIs(type), filter.in(`my.${type}.uid`, uids)))
	}
	/**
	 * Fetches every document in a list of UIDs.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getallbyuids}
	 */
	async getAllByUIDs<T extends TDocuments, K extends T["type"] = T["type"]>(
		type: K,
		uids: string[],
		params?: AllParams,
	): Promise<ExtractDocumentType<T, K>[]> {
		return this.dangerouslyGetAll(where(params, typeIs(type), filter.in(`my.${type}.uid`, uids)))
	}
	/**
	 * Fetches a one-of-a-kind document, such as a homepage or settings.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getsingle}
	 */
	async getSingle<T extends TDocuments, K extends T["type"] = T["type"]>(
		type: K,
		params?: Params,
	): Promise<ExtractDocumentType<T, K>> {
		return this.getFirst(where(params, typeIs(type)))
	}
	/**
	 * Fetches a page of documents of a type, such as for a blog index.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getbytype}
	 */
	async getByType<T extends TDocuments, K extends T["type"] = T["type"]>(
		type: K,
		params?: Params,
	): Promise<Query<ExtractDocumentType<T, K>>> {
		return this.get(where(params, typeIs(type)))
	}
	/**
	 * Fetches every document of a type, such as for a sitemap.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getallbytype}
	 */
	async getAllByType<T extends TDocuments, K extends T["type"] = T["type"]>(
		type: K,
		params?: AllParams,
	): Promise<ExtractDocumentType<T, K>[]> {
		return this.dangerouslyGetAll(where(params, typeIs(type)))
	}
	/**
	 * Fetches a page of documents with a tag.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getbytag}
	 */
	async getByTag<T extends TDocuments>(tag: string, params?: Params): Promise<Query<T>> {
		return this.get(where(params, filter.any("document.tags", [tag])))
	}
	/**
	 * Fetches every document with a tag.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getallbytag}
	 */
	async getAllByTag<T extends TDocuments>(tag: string, params?: AllParams): Promise<T[]> {
		return this.dangerouslyGetAll(where(params, filter.any("document.tags", [tag])))
	}
	/**
	 * Fetches a page of documents that have all of the given tags.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getbyeverytag}
	 */
	async getByEveryTag<T extends TDocuments>(tags: string[], params?: Params): Promise<Query<T>> {
		return this.get(where(params, filter.at("document.tags", tags)))
	}
	/**
	 * Fetches every document that has all of the given tags.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getallbyeverytag}
	 */
	async getAllByEveryTag<T extends TDocuments>(tags: string[], params?: AllParams): Promise<T[]> {
		return this.dangerouslyGetAll(where(params, filter.at("document.tags", tags)))
	}
	/**
	 * Fetches a page of documents that have any of the given tags.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getbysometags}
	 */
	async getBySomeTags<T extends TDocuments>(tags: string[], params?: Params): Promise<Query<T>> {
		return this.get(where(params, filter.any("document.tags", tags)))
	}
	/**
	 * Fetches every document that has any of the given tags.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getallbysometags}
	 */
	async getAllBySomeTags<T extends TDocuments>(tags: string[], params?: AllParams): Promise<T[]> {
		return this.dangerouslyGetAll(where(params, filter.any("document.tags", tags)))
	}

	/** Fetches a ref when you know its ID. */
	async getRefByID(id: string, params?: FetchParams): Promise<Ref> {
		return findRef(this.getRefs(params), "Ref", "id", id)
	}
	/**
	 * Fetches a ref by its name in Prismic.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getrefbylabel}
	 */
	async getRefByLabel(label: string, params?: FetchParams): Promise<Ref> {
		return findRef(this.getRefs(params), "Ref", "label", label)
	}
	/**
	 * Fetches a release when you know its ID.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getreleasebyid}
	 */
	async getReleaseByID(id: string, params?: FetchParams): Promise<Ref> {
		return findRef(this.getReleases(params), "Release", "id", id)
	}
	/**
	 * Fetches a release by its name in Prismic.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getreleasebylabel}
	 */
	async getReleaseByLabel(label: string, params?: FetchParams): Promise<Ref> {
		return findRef(this.getReleases(params), "Release", "label", label)
	}
	/**
	 * Switches the client to a release's content using its ID.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#querycontentfromreleasebyid}
	 */
	queryContentFromReleaseByID(id: string): void {
		this.queryContentFromRef(async (params) => (await this.getReleaseByID(id, params)).ref)
	}
	/**
	 * Switches the client to a release's content using its name.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#querycontentfromreleasebylabel}
	 */
	queryContentFromReleaseByLabel(label: string): void {
		this.queryContentFromRef(async (params) => (await this.getReleaseByLabel(label, params)).ref)
	}

	/**
	 * Fetches the repository's settings, such as its languages and types.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getrepository}
	 */
	async getRepository(params?: RepositoryParams): Promise<Repository> {
		const cached = this.#repository
		if (cached && cached.expiresAt > performance.now()) return cached.value
		const url = new URL(this.documentAPIEndpoint)
		const accessToken = params?.accessToken || this.accessToken
		if (accessToken) url.searchParams.set("access_token", accessToken)
		const reply = await send(this, url, params)
		if (reply.status === 404) {
			const message = `Prismic repository not found. Check that "${this.documentAPIEndpoint}" is pointing to the correct repository.`
			throw new errors.RepositoryNotFoundError(message, url.toString(), undefined)
		}
		if (!reply.ok) throw toError(reply, url.toString())
		const value: Repository = reply.json()
		this.#repository = { value, expiresAt: performance.now() + REPOSITORY_CACHE_TTL }
		return value
	}
	/**
	 * Fetches the refs for published content and releases.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getrefs}
	 */
	async getRefs(params?: FetchParams): Promise<Ref[]> {
		return (await this.getRepository(params)).refs
	}
	/**
	 * Fetches the ref for published content.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getmasterref}
	 */
	async getMasterRef(params?: FetchParams): Promise<Ref> {
		const ref = (await this.getRefs(params)).find((ref) => ref.isMasterRef)
		return ref ?? fail("Master ref could not be found.")
	}
	/**
	 * Fetches the releases available to preview or query.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getreleases}
	 */
	async getReleases(params?: FetchParams): Promise<Ref[]> {
		return (await this.getRefs(params)).filter((ref) => !ref.isMasterRef)
	}
	/**
	 * Fetches every tag used in the repository.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#gettags}
	 */
	async getTags(params?: FetchParams): Promise<string[]> {
		const { forms, tags } = await this.getRepository(params)
		if (!forms.tags) return tags
		const url = new URL(forms.tags.action)
		if (this.accessToken) url.searchParams.set("access_token", this.accessToken)
		const reply = await send(this, url, params)
		return reply.ok ? reply.json() : tags
	}

	/**
	 * Builds a query's URL so you can fetch it yourself.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#buildqueryurl}
	 */
	async buildQueryURL(params: Params = {}): Promise<string> {
		const { signal, fetchOptions, ...query } = params
		const repositoryParams = { accessToken: query.accessToken, signal, fetchOptions }
		const ref = query.ref || (await this.#resolveRef(repositoryParams))
		const integrationFieldsRef =
			query.integrationFieldsRef ||
			(await this.getRepository(repositoryParams)).integrationFieldsRef
		return buildQueryURL(this.documentAPIEndpoint, {
			...this.defaultParams,
			...query,
			ref,
			integrationFieldsRef: integrationFieldsRef || undefined,
			routes: query.routes || this.routes,
			brokenRoute: query.brokenRoute || this.brokenRoute,
			accessToken: query.accessToken || this.accessToken,
		})
	}
	/**
	 * Returns the URL to send an editor to when they open a preview.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#resolvepreviewurl}
	 */
	async resolvePreviewURL<LinkResolverReturnType>(
		args: {
			linkResolver?: LinkResolverFunction<LinkResolverReturnType>
			defaultURL: string
			previewToken?: string
			documentID?: string
		} & FetchParams,
	): Promise<string> {
		const { linkResolver, defaultURL, signal, fetchOptions } = args
		const request = this.#request ?? {}
		const isInQuery = !globalThis.location && "query" in request
		const requestURL = ("url" in request && request.url) || ""
		const { search } = globalThis.location ?? new URL(requestURL, "missing-host://")
		const searchParams = new URLSearchParams(search)
		const param = (name: string) =>
			(isInQuery ? request.query?.[name] : searchParams.get(name)) as string | null | undefined
		const documentID = args.documentID || param("documentId")
		const ref = args.previewToken || param("token")
		if (documentID == null || ref == null) return defaultURL
		const document = await this.getByID(documentID, { ref, lang: "*", signal, fetchOptions })
		const url = asLink(document, { linkResolver })
		return typeof url === "string" ? url : defaultURL
	}

	/**
	 * Switches the client back to published content.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#querylatestcontent}
	 */
	queryLatestContent(): void {
		this.#getRef = undefined
	}
	/**
	 * Switches the client to a specific version of your content.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#querycontentfromref}
	 */
	queryContentFromRef(ref: string | GetRef): void {
		this.#getRef = typeof ref === "string" ? () => ref : ref
	}

	/**
	 * Connects a GraphQL client, such as Apollo, to Prismic.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#graphqlfetch}
	 */
	async graphQLFetch(
		input: RequestInfo,
		init?: Omit<RequestInit, "signal"> & { signal?: AbortSignalLike },
	): Promise<Response> {
		const { accessToken, fetchOptions } = this
		const { integrationFieldsRef } = await this.getRepository()
		const ref = await this.#resolveRef({ accessToken, fetchOptions })
		const headers: Record<string, string> = { "prismic-ref": ref }
		if (accessToken) headers.authorization = `Token ${accessToken}`
		if (integrationFieldsRef) headers["prismic-integration-field-ref"] = integrationFieldsRef
		for (const [key, value] of Object.entries(init?.headers ?? {})) {
			headers[key.toLowerCase()] = value
		}
		const url = new URL(typeof input === "string" ? input : input.url)
		const query = (url.searchParams.get("query") ?? "").replace(
			/("""(?:\\"""|[^])*?"""|"(?:\\.|[^"\\\n])*"?)|#[^\n\r]*|[\n ]*([ {}])[\n ]*/g,
			"$1$2",
		)
		url.searchParams.set("query", query)
		url.searchParams.set("ref", ref)
		return (await this.fetchFn(url.toString(), { ...init, headers })) as Response
	}

	async #resolveRef(params?: RepositoryParams): Promise<string> {
		if (this.#autoPreviews) {
			const source: { get?(name: string): string | null; cookie?: string } | undefined =
				this.#request?.headers ?? globalThis.document
			const cookies = source?.get ? source.get("cookie") : source?.cookie
			const prefix = `${cookie.preview}=`
			const previewCookie = cookies?.split("; ").find((pair) => pair.startsWith(prefix))
			const previewRef = previewCookie?.slice(prefix.length).replace(/%3B/g, ";")
			if (previewRef) return previewRef
		}
		return (await this.#getRef?.(params)) || (await this.getMasterRef(params)).ref
	}

	async #query(params?: Params, attempt = 1): Promise<Reply> {
		const url = await this.buildQueryURL(params)
		const reply = await send(this, url, params)
		if (reply.ok) return reply
		const error = toError(reply, url)
		const isExpired = error instanceof errors.RefExpiredError
		const isRetryable = isExpired || error instanceof errors.RefNotFoundError
		if (attempt >= MAX_ATTEMPTS || !isRetryable) throw error
		if (!params?.ref) this.#repository = undefined
		const ref = error.message.match(/master ref is: (.*)$/i)?.[1]
		if (!ref) throw error
		const oldRef = new URL(url).searchParams.get("ref")
		const text = `[@prismicio/client] The ref (${oldRef}) was ${isExpired ? "expired" : "invalid"}. Now retrying with the latest master ref (${ref}). If you were previewing content, the response will not include draft content.`
		const at = performance.now()
		if (text !== lastWarning.text || at - lastWarning.at >= 5000) console.warn(text)
		lastWarning = { text, at }
		return this.#query({ ...params, ref }, attempt + 1)
	}
}

const ERRORS: Record<string, typeof errors.PrismicError> = {
	400: errors.ParsingError,
	401: errors.ForbiddenError,
	404: errors.NotFoundError,
	410: errors.RefExpiredError,
	"404 api_notfound_error": errors.RefNotFoundError,
	"404 api_security_error": errors.PreviewTokenExpiredError,
}
function toError({ status, text, json }: Reply, url: string): errors.PrismicError<unknown> {
	if (!ERRORS[status]) return new errors.PrismicError(undefined, url, text())
	const { type, message } = json()
	const isOtherSecurityError =
		type === "api_security_error" && !/preview token.*expired/i.test(message)
	const ErrorType = (!isOtherSecurityError && ERRORS[`${status} ${type}`]) || ERRORS[status]
	return new ErrorType<unknown>(message, url, json())
}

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
	/**
	 * Creates a client for reading content from Prismic.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#createclient}
	 */
	<TDocuments extends PrismicDocument>(
		...args: ConstructorParameters<typeof Client>
	): Client<TDocuments>
}
export const createClient: CreateClient = <TDocuments extends PrismicDocument>(
	...args: ConstructorParameters<typeof Client>
) => new Client<TDocuments>(...args)
