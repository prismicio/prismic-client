import assert from "node:assert/strict"
import { describe, test } from "node:test"

import type { Client, PrismicDocument } from "@prismicio/client"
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
} from "@prismicio/client"

import {
	accessToken,
	createTestClient,
	docs,
	getRepositoryRequests,
	getSearches,
	getWaitTime,
	masterRef,
	mockResponses,
	queueResponses,
	release,
	response,
} from "./utils.ts"

test("throws if repositoryName is accessed but unavailable", () => {
	const client = createClient("https://example.com/custom")
	assert.throws(() => client.repositoryName, /prefer-repository-name/i)
})

// TODO: Remove when alias gets removed
test("aliases endpoint to documentAPIEndpoint", () => {
	const client = createTestClient()
	assert.equal(client.endpoint, client.documentAPIEndpoint)
	client.endpoint = "https://example.com/custom"
	assert.equal(client.documentAPIEndpoint, "https://example.com/custom")
})

type Docs = typeof docs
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

for (const { name, fn } of [...singleCases, ...paginatedCases, ...allCases]) {
	describe(name, () => {
		test("supports params and fetch options", async () => {
			const client = createTestClient()
			client.defaultParams = { after: "foo" }
			client.fetchOptions = { cache: "no-cache" }
			await fn(client, docs, { routes: [], fetchOptions: { headers: { foo: "bar" } } })
			assert.equal(getSearches(client).at(-1)?.get("after"), "foo")
			assert.equal(getSearches(client).at(-1)?.get("routes"), "[]")
			assert.partialDeepStrictEqual(client.fetchFn.mock.calls.at(-1)?.arguments[1], {
				cache: "no-cache",
				headers: { foo: "bar" },
			})
		})

		test("supports signal", async () => {
			const client = createTestClient()
			const signal = AbortSignal.abort()
			await assert.rejects(async () => fn(client, docs, { signal }), /aborted/)
			await assert.rejects(async () => fn(client, docs, { fetchOptions: { signal } }), /aborted/)
		})

		test("retries with the master ref when an invalid ref is used", async () => {
			const client = createTestClient()
			queueResponses(client, async () => response.repository("invalid"))
			await fn(client, docs)
			assert.ok(getSearches(client).some((params) => params.get("ref") === "invalid"))
			assert.notEqual(getSearches(client).at(-1)?.get("ref"), "invalid")
		})

		test("retries with the master ref when an expired ref is used", async () => {
			const client = createTestClient()
			queueResponses(
				client,
				async () => response.repository("expired"),
				async () => response.refExpired(masterRef),
			)
			await fn(client, docs)
			assert.ok(getSearches(client).some((params) => params.get("ref") === "expired"))
			assert.equal(getSearches(client).at(-1)?.get("ref"), masterRef)
		})

		test("waits before retrying a rate limited request without a retry-after header", async () => {
			const client = createTestClient()
			const search = [new Response(null, { status: 429 }), response.search([{ id: "1" }])]
			mockResponses(client, { search })
			assert.ok(Math.abs((await getWaitTime(() => fn(client, docs))) - 1500) < 50)
		})
	})
}

for (const { name, fn } of singleCases) {
	test(`${name} throws if no document is returned`, async () => {
		const client = createTestClient()
		mockResponses(client)
		await assert.rejects(async () => fn(client, docs), NotFoundError)
	})
}

for (const { name, fn } of allCases) {
	describe(name, () => {
		test("fetches every page", async () => {
			const client = createTestClient()
			const ids = [docs.default3.id, docs.default4.id]
			const res = await fn(client, docs, { filters: [filter.in("document.id", ids)], pageSize: 1 })
			assert.deepEqual(res.map((doc) => doc.id).sort(), ids.sort())
			assert.equal(getSearches(client).at(-1)?.get("pageSize"), "1")
		})

		test("uses a default page size", async () => {
			const client = createTestClient()
			await fn(client, docs)
			assert.equal(getSearches(client).at(-1)?.get("pageSize"), "100")
		})

		test("supports limit", async () => {
			const client = createTestClient()
			assert.equal(((await fn(client, docs, { limit: 1 })) as unknown[]).length, 1)
		})
	})
}

test("waits as long as the server asks before each retry", async () => {
	const client = createTestClient()
	const search = ["3", "5", "0"].map(
		(seconds) => new Response(null, { status: 429, headers: { "retry-after": seconds } }),
	)
	mockResponses(client, { search: [...search, response.search([])] })
	assert.ok(Math.abs((await getWaitTime(() => client.get())) - 8000) < 50)
	assert.equal(getSearches(client).length, 4)
})

for (const { error, status, type, message } of [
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
]) {
	test(`throws ${error.name} for a ${status} ${type} response`, async () => {
		const client = createTestClient()
		mockResponses(client, { search: [Response.json({ type, message }, { status })] })
		const res = await client.get({ lang: "foo" }).catch((error) => error)
		assert.ok(res instanceof PrismicError)
		assert.equal(res.constructor, error)
		assert.equal(res.message, message)
		assert.equal(new URL(res.url!).searchParams.get("lang"), "foo")
		assert.deepEqual(res.response, { type, message })
		assert.equal(getSearches(client).length, 1)
	})
}

test("throws PrismicError for an unknown error response", async () => {
	const client = createTestClient()
	mockResponses(client, { search: [new Response("foo", { status: 500 })] })
	const res = await client.get({ lang: "foo" }).catch((error) => error)
	assert.equal(res.constructor, PrismicError)
	assert.equal(res.message, "An invalid API response was returned")
	assert.equal(new URL(res.url).searchParams.get("lang"), "foo")
	assert.equal(res.response, "foo")
})

test("throws a ForbiddenError when a ref or preview token cannot be used", () => {
	assert.ok(RefNotFoundError.prototype instanceof ForbiddenError)
	assert.ok(RefExpiredError.prototype instanceof ForbiddenError)
	assert.ok(PreviewTokenExpiredError.prototype instanceof ForbiddenError)
})

test("throws and warns once if every ref is invalid", async (t) => {
	const client = createTestClient()
	const warn = t.mock.method(console, "warn", () => {})
	client.fetchFn.mock.mockImplementation(async (url) =>
		String(url).includes("/documents/search")
			? response.refNotFound("invalid")
			: response.repository("invalid"),
	)
	await assert.rejects(async () => client.get(), RefNotFoundError)
	assert.equal(warn.mock.callCount(), 1)
	assert.ok(warn.mock.calls.some((call) => /\(invalid\) was invalid/i.test(call.arguments[0])))
})

test("warns about the same ref at most once every 5 seconds", async (t) => {
	const client = createTestClient()
	const warn = t.mock.method(console, "warn", () => {})
	const ref = crypto.randomUUID()
	const get = async () => {
		queueResponses(client, async () => response.refExpired(masterRef))
		await client.get({ ref })
	}
	await client.getRepository()
	await get()
	await get()
	assert.equal(warn.mock.callCount(), 1)
	assert.ok(warn.mock.calls.some((call) => call.arguments[0].includes(`(${ref}) was expired`)))
	const now = performance.now()
	t.mock.method(performance, "now", () => now + 5000)
	await client.getRepository()
	await get()
	assert.equal(warn.mock.callCount(), 2)
})

test("fetches a new master ref after an invalid ref is used", async () => {
	const client = createTestClient()
	queueResponses(client, async () => response.repository("invalid"))
	await client.get()
	await client.get()
	assert.notEqual(getSearches(client).at(-1)?.get("ref"), "invalid")
	assert.equal(getRepositoryRequests(client).length, 2)
})

test("caches repository metadata for 5 seconds", async (t) => {
	const client = createTestClient()
	await client.get()
	await client.get()
	assert.equal(getRepositoryRequests(client).length, 1)
	const now = performance.now()
	t.mock.method(performance, "now", () => now + 5000)
	await client.get()
	assert.equal(getRepositoryRequests(client).length, 2)
})

test("sends the access token and fetch options with every request", async () => {
	const client = createTestClient()
	mockResponses(client)
	const init = { cache: "no-cache", headers: { foo: "bar" } } as const
	await client.get({ ref: "foo", accessToken: "token", fetchOptions: init })
	assert.equal(getRepositoryRequests(client)[0].get("access_token"), "token")
	assert.partialDeepStrictEqual(client.fetchFn.mock.calls[0].arguments[1], init)
	assert.equal(getSearches(client).at(-1)?.get("access_token"), "token")
	assert.partialDeepStrictEqual(client.fetchFn.mock.calls.at(-1)?.arguments[1], init)
})

test("supports signal in the client's fetch options", async () => {
	const client = createTestClient()
	client.fetchOptions = { signal: AbortSignal.abort() }
	await assert.rejects(async () => client.get(), /aborted/)
	await client.get({ fetchOptions: { signal: new AbortController().signal } })
})

test("supports the integration fields ref", async () => {
	const client = createTestClient()
	const refs = [{ ref: "ref", isMasterRef: true }]
	mockResponses(client, { repository: Response.json({ refs, integrationFieldsRef: "foo" }) })
	await client.get()
	assert.equal(getSearches(client).at(-1)?.get("integrationFieldsRef"), "foo")
	await client.get({ integrationFieldsRef: "bar" })
	assert.equal(getSearches(client).at(-1)?.get("integrationFieldsRef"), "bar")
})

test("shares concurrent equivalent network requests", async () => {
	const client = createTestClient()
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
	assert.equal(getRepositoryRequests(client).length, 3)
	assert.equal(getSearches(client).length, 3)
	await client.get()
	assert.equal(getSearches(client).length, 4)
})

test("keeps string filters when a method adds its own", async () => {
	const client = createTestClient()
	const { id, type } = docs.default
	const res = await client.getByType(type, { filters: filter.not("document.id", id) })
	const ids = res.results.map((doc) => doc.id)
	assert.ok(ids.includes(docs.default2.id))
	assert.equal(ids.includes(id), false)
})

type MetadataCase = {
	name: keyof Client
	fn: (
		args: { client: Client; accessToken: string; docs: Docs; release: typeof release },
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

for (const { name, fn } of metadataCases) {
	describe(name, () => {
		test("supports fetch options", async () => {
			const client = createTestClient()
			client.fetchOptions = { cache: "no-cache" }
			const params = { fetchOptions: { headers: { foo: "bar" } } }
			await fn({ client, accessToken, docs, release }, params)
			assert.partialDeepStrictEqual(client.fetchFn.mock.calls.at(-1)?.arguments[1], {
				cache: "no-cache",
				headers: { foo: "bar" },
			})
		})

		test("supports signal", async () => {
			const client = createTestClient()
			const signal = AbortSignal.abort()
			for (const params of [{ signal }, { fetchOptions: { signal } }]) {
				await assert.rejects(
					async () => fn({ client, accessToken, docs, release }, params),
					/aborted/,
				)
			}
		})
	})
}
