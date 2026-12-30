import { describe, vi } from "vitest"

import type { Client } from "../src"
import { RefNotFoundError, createClient, filter } from "../src"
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

// Every other query method calls one of these and only adds filters.
const queryCases: {
	name: keyof Client
	fn: (client: Client, params?: Parameters<Client["get"]>[0]) => unknown
}[] = [
	{ name: "get", fn: (client, params) => client.get(params) },
	{ name: "getFirst", fn: (client, params) => client.getFirst(params) },
	{ name: "dangerouslyGetAll", fn: (client, params) => client.dangerouslyGetAll(params) },
]

describe.for(queryCases)("$name", async ({ fn }) => {
	it("supports params", async ({ expect, client }) => {
		await fn(client, { after: "foo", routes: [] })
		expect(client).toHaveLastFetchedContentAPI({ after: "foo", routes: "[]" })
	})

	it("supports default params", async ({ expect, client }) => {
		client.defaultParams = { after: "foo" }
		await fn(client, { routes: [] })
		expect(client).toHaveLastFetchedContentAPI({ after: "foo", routes: "[]" })
	})

	it("uses cached repository metadata within the client's repository cache TTL", async ({
		expect,
		client,
	}) => {
		vi.useFakeTimers({ toFake: ["Date", "performance"] })
		await fn(client)
		await fn(client)
		vi.advanceTimersByTime(5000)
		await fn(client)
		expect(client).toHaveFetchedRepoTimes(2)
		vi.useRealTimers()
	})

	it("retries with the master ref when an invalid ref is used", async ({
		expect,
		client,
		response,
	}) => {
		vi.mocked(client.fetchFn).mockResolvedValueOnce(response.repository("invalid"))
		await fn(client)
		expect(client).toHaveFetchedContentAPI({ ref: "invalid" })
		expect(client).not.toHaveLastFetchedContentAPI({ ref: "invalid" })
	})

	it("throws if the maximum number of retries with invalid refs is reached", async ({
		expect,
		client,
		response,
	}) => {
		vi.mocked(client.fetchFn)
			.mockResolvedValueOnce(response.repository("invalid"))
			.mockResolvedValueOnce(response.refNotFound("invalid"))
			.mockResolvedValueOnce(response.repository("invalid"))
			.mockResolvedValueOnce(response.refNotFound("invalid"))
		await expect(() => fn(client)).rejects.toThrow(RefNotFoundError)
	})

	it("fetches a new master ref on subsequent queries if an invalid ref is used", async ({
		expect,
		client,
		response,
	}) => {
		vi.mocked(client.fetchFn).mockResolvedValueOnce(response.repository("invalid"))
		await fn(client)
		expect(client).toHaveFetchedContentAPI({ ref: "invalid" })
		expect(client).not.toHaveLastFetchedContentAPI({ ref: "invalid" })
		await fn(client)
		expect(client).not.toHaveLastFetchedContentAPI({ ref: "invalid" })
		expect(client).toHaveFetchedRepoTimes(2)
	})

	it("retries with the master ref when an expired ref is used", async ({
		expect,
		client,
		masterRef,
		response,
	}) => {
		vi.mocked(client.fetchFn)
			.mockResolvedValueOnce(response.repository("expired"))
			.mockResolvedValueOnce(response.refExpired(masterRef))
		await fn(client)
		expect(client).toHaveFetchedContentAPI({ ref: "expired" })
		expect(client).toHaveLastFetchedContentAPI({ ref: masterRef })
	})

	it("throttles invalid ref logs", async ({ expect, client, response }) => {
		vi.mocked(client.fetchFn)
			.mockResolvedValueOnce(response.repository("invalid"))
			.mockResolvedValueOnce(response.refNotFound("invalid"))
			.mockResolvedValueOnce(response.repository("invalid"))
			.mockImplementation(() => Promise.resolve(response.refNotFound("invalid")))
		await expect(() => fn(client)).rejects.toThrow(RefNotFoundError)
		expect(console.warn).toHaveBeenCalledTimes(1)
	})

	it("waits before retrying a rate limited request without a retry-after header", async ({
		expect,
		client,
		response,
	}) => {
		vi.mocked(client.fetchFn)
			.mockResolvedValueOnce(new Response(null, { status: 429 }))
			.mockResolvedValueOnce(response.repository("ref"))
			.mockResolvedValueOnce(response.search([{ id: "1" }]))
		expect(await getWaitTime(() => fn(client))).toBe(1500)
	})

	it("supports fetch options", async ({ expect, client }) => {
		await fn(client, { fetchOptions: { cache: "no-cache" } })
		expect(client).toHaveLastFetchedContentAPI({}, { cache: "no-cache" })
	})

	it("supports default fetch options", async ({ expect, client }) => {
		client.fetchOptions = { cache: "no-cache" }
		await fn(client, { fetchOptions: { headers: { foo: "bar" } } })
		expect(client).toHaveLastFetchedContentAPI({}, { cache: "no-cache", headers: { foo: "bar" } })
	})

	it("supports signal", async ({ expect, client }) => {
		await expect(() =>
			fn(client, { fetchOptions: { signal: AbortSignal.abort() } }),
		).rejects.toThrow("aborted")
	})

	it("shares concurrent equivalent network requests", async ({ expect, client }) => {
		const controller1 = new AbortController()
		const controller2 = new AbortController()
		await Promise.all([
			fn(client),
			fn(client),
			fn(client, { signal: controller1.signal }),
			fn(client, { signal: controller1.signal }),
			fn(client, { signal: controller2.signal }),
			fn(client, { signal: controller2.signal }),
		])
		await fn(client)
		expect(client).toHaveFetchedRepoTimes(3)
		expect(client).toHaveFetchedContentAPITimes(4)
	})
})

// TODO: Remove when string filters are no longer supported.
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

it.for(metadataCases)(
	"$name supports fetch options",
	async ({ fn }, { expect, client, accessToken, docs, release }) => {
		await fn({ client, accessToken, docs, release }, { fetchOptions: { cache: "no-cache" } })
		expect(client.fetchFn).toHaveBeenLastCalledWith(
			expect.anything(),
			expect.objectContaining({ cache: "no-cache" }),
		)
	},
)

it("supports default fetch options", async ({ expect, client }) => {
	client.fetchOptions = { cache: "no-cache" }
	await client.getRepository({ fetchOptions: { headers: { foo: "bar" } } })
	expect(client.fetchFn).toHaveBeenLastCalledWith(
		expect.anything(),
		expect.objectContaining({ cache: "no-cache", headers: { foo: "bar" } }),
	)
})
