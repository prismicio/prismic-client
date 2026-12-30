import { describe, vi } from "vitest"

import type { Client, PrismicDocument } from "../src"
import {
	ForbiddenError,
	NotFoundError,
	ParsingError,
	PreviewTokenExpiredError,
	PrismicError,
	RefExpiredError,
	RefNotFoundError,
	createClient,
	filter,
} from "../src"
import type { Fixtures } from "./it"
import { getWaitTime, it, mockResponses } from "./it"

it("throws if repositoryName is accessed but unavailable", async ({ expect }) => {
	const client = createClient("https://example.com/custom")
	expect(() => client.repositoryName).toThrow(/prefer-repository-name/i)
})

// TODO: Remove when alias gets removed
it("aliases endpoint to documentAPIEndpoint", async ({ expect, client }) => {
	expect(client.endpoint).toBe(client.documentAPIEndpoint)
	client.endpoint = "https://example.com/custom"
	expect(client.documentAPIEndpoint).toBe("https://example.com/custom")
})

type Docs = Fixtures["docs"]
type Params = Parameters<Client["get"]>[0]
type AllParams = Parameters<Client["dangerouslyGetAll"]>[0]
type QueryCase = {
	name: keyof Client
	fn: (client: Client, docs: Docs, params?: Params) => Promise<unknown>
}

const singleCases: QueryCase[] = [
	{ name: "getFirst", fn: (client, _, params) => client.getFirst(params) },
	{ name: "getByID", fn: (client, docs, params) => client.getByID(docs.default.id, params) },
	{
		name: "getByUID",
		fn: (client, { default: { type, uid } }, params) => client.getByUID(type, uid, params),
	},
	{
		name: "getSingle",
		fn: (client, docs, params) => client.getSingle(docs.defaultSingle.type, params),
	},
]

const paginatedCases: QueryCase[] = [
	{ name: "get", fn: (client, _, params) => client.get(params) },
	{
		name: "getByIDs",
		fn: (client, { default3, default4 }, params) =>
			client.getByIDs([default3.id, default4.id], params),
	},
	{
		name: "getByUIDs",
		fn: (client, { default3, default4 }, params) =>
			client.getByUIDs(default3.type, [default3.uid, default4.uid], params),
	},
	{ name: "getByType", fn: (client, docs, params) => client.getByType(docs.default.type, params) },
	{ name: "getByTag", fn: (client, docs, params) => client.getByTag(docs.default.tags[0], params) },
	{
		name: "getBySomeTags",
		fn: (client, docs, params) => client.getBySomeTags(docs.default3.tags, params),
	},
	{
		name: "getByEveryTag",
		fn: (client, docs, params) => client.getByEveryTag(docs.default3.tags, params),
	},
]

const allCases: {
	name: keyof Client
	fn: (client: Client, docs: Docs, params?: AllParams) => Promise<PrismicDocument[]>
}[] = [
	{ name: "dangerouslyGetAll", fn: (client, _, params) => client.dangerouslyGetAll(params) },
	{
		name: "getAllByIDs",
		fn: (client, { default3, default4 }, params) =>
			client.getAllByIDs([default3.id, default4.id], params),
	},
	{
		name: "getAllByUIDs",
		fn: (client, { default3, default4 }, params) =>
			client.getAllByUIDs(default3.type, [default3.uid, default4.uid], params),
	},
	{
		name: "getAllByType",
		fn: (client, docs, params) => client.getAllByType(docs.default.type, params),
	},
	{
		name: "getAllByTag",
		fn: (client, docs, params) => client.getAllByTag(docs.default.tags[0], params),
	},
	{
		name: "getAllBySomeTags",
		fn: (client, docs, params) => client.getAllBySomeTags(docs.default3.tags, params),
	},
	{
		name: "getAllByEveryTag",
		fn: (client, docs, params) => client.getAllByEveryTag(docs.default3.tags, params),
	},
]

describe.for([...singleCases, ...paginatedCases, ...allCases])("$name", async ({ fn }) => {
	it("supports params and fetch options", async ({ expect, client, docs }) => {
		client.defaultParams = { after: "foo" }
		client.fetchOptions = { cache: "no-cache" }
		await fn(client, docs, { routes: [], fetchOptions: { headers: { foo: "bar" } } })
		expect(client).toHaveLastFetchedContentAPI(
			{ after: "foo", routes: "[]" },
			{ cache: "no-cache", headers: { foo: "bar" } },
		)
	})

	it("supports signal", async ({ expect, client, docs }) => {
		const signal = AbortSignal.abort()
		await expect(() => fn(client, docs, { signal })).rejects.toThrow("aborted")
		await expect(() => fn(client, docs, { fetchOptions: { signal } })).rejects.toThrow("aborted")
	})

	it("retries with the master ref when an invalid ref is used", async ({
		expect,
		client,
		docs,
		response,
	}) => {
		vi.mocked(client.fetchFn).mockResolvedValueOnce(response.repository("invalid"))
		await fn(client, docs)
		expect(client).toHaveFetchedContentAPI({ ref: "invalid" })
		expect(client).not.toHaveLastFetchedContentAPI({ ref: "invalid" })
	})

	it("retries with the master ref when an expired ref is used", async ({
		expect,
		client,
		docs,
		masterRef,
		response,
	}) => {
		vi.mocked(client.fetchFn)
			.mockResolvedValueOnce(response.repository("expired"))
			.mockResolvedValueOnce(response.refExpired(masterRef))
		await fn(client, docs)
		expect(client).toHaveFetchedContentAPI({ ref: "expired" })
		expect(client).toHaveLastFetchedContentAPI({ ref: masterRef })
	})

	it("waits before retrying a rate limited request without a retry-after header", async ({
		expect,
		client,
		docs,
		response,
	}) => {
		const search = [new Response(null, { status: 429 }), response.search([{ id: "1" }])]
		mockResponses(client, { search })
		expect(await getWaitTime(() => fn(client, docs))).toBeCloseTo(1500, -2)
	})
})

it.for(singleCases)(
	"$name throws if no document is returned",
	async ({ fn }, { expect, client, docs }) => {
		mockResponses(client)
		await expect(() => fn(client, docs)).rejects.toThrow(NotFoundError)
	},
)

describe.for(allCases)("$name", async ({ fn }) => {
	it("fetches every page", async ({ expect, client, docs }) => {
		const ids = [docs.default3.id, docs.default4.id]
		const res = await fn(client, docs, { filters: [filter.in("document.id", ids)], pageSize: 1 })
		expect(res.map((doc) => doc.id).sort()).toEqual(ids.sort())
		expect(client).toHaveLastFetchedContentAPI({ pageSize: "1" })
	})

	it("uses a default page size", async ({ expect, client, docs }) => {
		await fn(client, docs)
		expect(client).toHaveLastFetchedContentAPI({ pageSize: "100" })
	})

	it("supports limit", async ({ expect, client, docs }) => {
		expect(await fn(client, docs, { limit: 1 })).toHaveLength(1)
	})
})

it("waits as long as the server asks before each retry", async ({ expect, client, response }) => {
	const search = ["3", "5", "0"].map(
		(seconds) => new Response(null, { status: 429, headers: { "retry-after": seconds } }),
	)
	mockResponses(client, { search: [...search, response.search([])] })
	expect(await getWaitTime(() => client.get())).toBeCloseTo(8000, -2)
	expect(client).toHaveFetchedContentAPITimes(4)
})

it.for([
	{ error: ParsingError, status: 400, type: "parsing-error", message: "invalid filter" },
	{ error: ForbiddenError, status: 401, type: "api_security_error", message: "invalid token" },
	{ error: NotFoundError, status: 404, type: "unknown", message: "not found" },
	{ error: NotFoundError, status: 404, type: "api_security_error", message: "not found" },
	{
		error: PreviewTokenExpiredError,
		status: 404,
		type: "api_security_error",
		message: "the preview token has expired",
	},
	{ error: RefNotFoundError, status: 404, type: "api_notfound_error", message: "ref not found" },
	{ error: RefExpiredError, status: 410, type: "api_validation_error", message: "ref expired" },
])(
	"throws $error.name for a $status $type response",
	async ({ error, status, type, message }, { expect, client }) => {
		mockResponses(client, { search: [Response.json({ type, message }, { status })] })
		const res = await client.get({ lang: "foo" }).catch((error) => error)
		expect(res).toBeInstanceOf(PrismicError)
		expect(res.constructor).toBe(error)
		expect(res.message).toBe(message)
		expect(res.url).toHaveSearchParam("lang", "foo")
		expect(res.response).toStrictEqual({ type, message })
		expect(client).toHaveFetchedContentAPITimes(1)
	},
)

it("throws PrismicError for an unknown error response", async ({ expect, client }) => {
	mockResponses(client, { search: [new Response("foo", { status: 500 })] })
	const res = await client.get({ lang: "foo" }).catch((error) => error)
	expect(res.constructor).toBe(PrismicError)
	expect(res.message).toBe("An invalid API response was returned")
	expect(res.url).toHaveSearchParam("lang", "foo")
	expect(res.response).toBe("foo")
})

it("throws a ForbiddenError when a ref or preview token cannot be used", ({ expect }) => {
	expect(RefNotFoundError.prototype).toBeInstanceOf(ForbiddenError)
	expect(RefExpiredError.prototype).toBeInstanceOf(ForbiddenError)
	expect(PreviewTokenExpiredError.prototype).toBeInstanceOf(ForbiddenError)
})

it("throws and warns once if every ref is invalid", async ({ expect, client, response }) => {
	vi.mocked(client.fetchFn).mockImplementation(async (url) =>
		String(url).includes("/documents/search")
			? response.refNotFound("invalid")
			: response.repository("invalid"),
	)
	await expect(() => client.get()).rejects.toThrow(RefNotFoundError)
	expect(console.warn).toHaveBeenCalledTimes(1)
	expect(console.warn).toHaveBeenCalledWith(expect.stringMatching(/\(invalid\) was invalid/i))
})

it("warns about the same ref at most once every 5 seconds", async ({
	expect,
	client,
	masterRef,
	response,
}) => {
	vi.useFakeTimers({ toFake: ["Date", "performance"] })
	const ref = crypto.randomUUID()
	const get = async () => {
		vi.mocked(client.fetchFn).mockResolvedValueOnce(response.refExpired(masterRef))
		await client.get({ ref })
	}
	await client.getRepository()
	await get()
	await get()
	expect(console.warn).toHaveBeenCalledTimes(1)
	expect(console.warn).toHaveBeenCalledWith(expect.stringContaining(`(${ref}) was expired`))
	vi.advanceTimersByTime(5000)
	await client.getRepository()
	await get()
	expect(console.warn).toHaveBeenCalledTimes(2)
})

it("fetches a new master ref after an invalid ref is used", async ({
	expect,
	client,
	response,
}) => {
	vi.mocked(client.fetchFn).mockResolvedValueOnce(response.repository("invalid"))
	await client.get()
	await client.get()
	expect(client).not.toHaveLastFetchedContentAPI({ ref: "invalid" })
	expect(client).toHaveFetchedRepoTimes(2)
})

it("caches repository metadata for 5 seconds", async ({ expect, client }) => {
	vi.useFakeTimers({ toFake: ["Date", "performance"] })
	await client.get()
	await client.get()
	expect(client).toHaveFetchedRepoTimes(1)
	vi.advanceTimersByTime(5000)
	await client.get()
	expect(client).toHaveFetchedRepoTimes(2)
})

it("sends the access token and fetch options with every request", async ({ expect, client }) => {
	mockResponses(client)
	const init = { cache: "no-cache", headers: { foo: "bar" } } as const
	await client.get({ ref: "foo", accessToken: "token", fetchOptions: init })
	expect(client).toHaveFetchedRepo({ access_token: "token" }, init)
	expect(client).toHaveLastFetchedContentAPI({ access_token: "token" }, init)
})

it("supports signal in the client's fetch options", async ({ expect, client }) => {
	client.fetchOptions = { signal: AbortSignal.abort() }
	await expect(() => client.get()).rejects.toThrow("aborted")
	await client.get({ fetchOptions: { signal: new AbortController().signal } })
})

it("supports the integration fields ref", async ({ expect, client }) => {
	const refs = [{ ref: "ref", isMasterRef: true }]
	mockResponses(client, { repository: Response.json({ refs, integrationFieldsRef: "foo" }) })
	await client.get()
	expect(client).toHaveLastFetchedContentAPI({ integrationFieldsRef: "foo" })
	await client.get({ integrationFieldsRef: "bar" })
	expect(client).toHaveLastFetchedContentAPI({ integrationFieldsRef: "bar" })
})

it("shares concurrent equivalent network requests", async ({ expect, client }) => {
	const { signal: signal1 } = new AbortController()
	const { signal: signal2 } = new AbortController()
	await Promise.all([
		client.get(),
		client.get(),
		client.get({ signal: signal1 }),
		client.get({ signal: signal1 }),
		client.get({ signal: signal2 }),
		client.get({ signal: signal2 }),
	])
	expect(client).toHaveFetchedRepoTimes(3)
	expect(client).toHaveFetchedContentAPITimes(3)
	await client.get()
	expect(client).toHaveFetchedContentAPITimes(4)
})

it("keeps string filters when a method adds its own", async ({ expect, client, docs }) => {
	const { id, type } = docs.default
	const res = await client.getByType(type, { filters: filter.not("document.id", id) })
	const ids = res.results.map((doc) => doc.id)
	expect(ids).toContain(docs.default2.id)
	expect(ids).not.toContain(id)
})

type MetadataCase = {
	name: keyof Client
	fn: (
		args: Pick<Fixtures, "client" | "accessToken" | "docs" | "release">,
		params?: Parameters<Client["get"]>[0],
	) => unknown
}

const metadataCases: MetadataCase[] = [
	{
		name: "getMasterRef",
		fn: ({ client }, params) => client.getMasterRef(params),
	},
	{
		name: "getRefByID",
		fn: ({ client, release, accessToken }, params) => {
			client.accessToken = accessToken

			return client.getRefByID(release.id, params)
		},
	},
	{
		name: "getRefByLabel",
		fn: ({ client, release, accessToken }, params) => {
			client.accessToken = accessToken

			return client.getRefByLabel(release.label, params)
		},
	},
	{
		name: "getRefs",
		fn: ({ client }, params) => client.getRefs(params),
	},
	{
		name: "getReleaseByID",
		fn: ({ client, release, accessToken }, params) => {
			client.accessToken = accessToken

			return client.getReleaseByID(release.id, params)
		},
	},
	{
		name: "getReleaseByLabel",
		fn: ({ client, release, accessToken }, params) => {
			client.accessToken = accessToken

			return client.getReleaseByLabel(release.label, params)
		},
	},
	{
		name: "getReleases",
		fn: ({ client, accessToken }, params) => {
			client.accessToken = accessToken

			return client.getReleases(params)
		},
	},
	{
		name: "getTags",
		fn: ({ client }, params) => client.getTags(params),
	},
	{
		name: "getRepository",
		fn: ({ client }, params) => client.getRepository(params),
	},
	{
		name: "buildQueryURL",
		fn: ({ client }, params) => client.buildQueryURL(params),
	},
	{
		name: "resolvePreviewURL",
		fn: ({ client, docs }, params) =>
			client.resolvePreviewURL({
				documentID: docs.default.id,
				previewToken: "abc",
				defaultURL: "/default",
				...params,
			}),
	},
]

describe.for(metadataCases)("$name", async ({ fn }) => {
	it("supports fetch options", async ({ expect, client, accessToken, docs, release }) => {
		client.fetchOptions = { cache: "no-cache" }
		const params = { fetchOptions: { headers: { foo: "bar" } } }
		await fn({ client, accessToken, docs, release }, params)
		expect(client.fetchFn).toHaveBeenLastCalledWith(
			expect.anything(),
			expect.objectContaining({ cache: "no-cache", headers: { foo: "bar" } }),
		)
	})

	it("supports signal", async ({ expect, client, accessToken, docs, release }) => {
		const signal = AbortSignal.abort()
		for (const params of [{ signal }, { fetchOptions: { signal } }]) {
			await expect(async () => fn({ client, accessToken, docs, release }, params)).rejects.toThrow(
				"aborted",
			)
		}
	})
})
