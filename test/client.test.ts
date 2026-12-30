import { describe, vi } from "vitest"

import type { Client, PrismicDocument } from "../src"
import { NotFoundError, RefNotFoundError, createClient, filter } from "../src"
import type { Fixtures } from "./it"
import { getWaitTime, it } from "./it"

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
		vi.mocked(client.fetchFn)
			.mockResolvedValueOnce(response.repository("ref"))
			.mockResolvedValueOnce(new Response(null, { status: 429 }))
			.mockResolvedValueOnce(response.search([{ id: "1" }]))
		expect(await getWaitTime(() => fn(client, docs))).toBe(1500)
	})
})

it.for(singleCases)(
	"$name throws if no document is returned",
	async ({ fn }, { expect, client, docs, response }) => {
		vi.mocked(client.fetchFn)
			.mockResolvedValueOnce(response.repository("ref"))
			.mockResolvedValueOnce(response.search([]))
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

it("throws and warns once if every ref is invalid", async ({ expect, client, response }) => {
	vi.mocked(client.fetchFn).mockImplementation(async (url) =>
		String(url).includes("/documents/search")
			? response.refNotFound("invalid")
			: response.repository("invalid"),
	)
	await expect(() => client.get()).rejects.toThrow(RefNotFoundError)
	expect(console.warn).toHaveBeenCalledTimes(1)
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

it("shares concurrent equivalent network requests", async ({ expect, client }) => {
	const { signal } = new AbortController()
	await Promise.all([client.get(), client.get(), client.get({ signal }), client.get({ signal })])
	expect(client).toHaveFetchedRepoTimes(2)
	expect(client).toHaveFetchedContentAPITimes(2)
	await client.get()
	expect(client).toHaveFetchedContentAPITimes(3)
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
