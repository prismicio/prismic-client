import assert from "node:assert/strict"
import { describe, test } from "node:test"

import type { Client, Ref } from "@prismicio/client"
import { RefNotFoundError, createClient } from "@prismicio/client"

import {
	accessToken,
	createTestClient,
	docs,
	getRepositoryRequests,
	getSearches,
	queueResponses,
	release,
	response,
} from "./utils.ts"

test("throws if repositoryName is accessed but unavailable", async () => {
	const client = createClient("https://example.com/custom")
	assert.throws(() => client.repositoryName, /prefer-repository-name/i)
})

// TODO: Remove when alias gets removed
test("aliases endpoint to documentAPIEndpoint", async () => {
	const client = createTestClient()
	assert.equal(client.endpoint, client.documentAPIEndpoint)
	client.endpoint = "https://example.com/custom"
	assert.equal(client.documentAPIEndpoint, "https://example.com/custom")
})

type Docs = typeof docs

type QueryCase = {
	name: keyof Client
	fn: (args: { client: Client; docs: Docs }, params?: Parameters<Client["get"]>[0]) => unknown
}

const queryCases: QueryCase[] = [
	{
		name: "get",
		fn: ({ client }, params) => client.get(params),
	},
	{
		name: "getFirst",
		fn: ({ client }, params) => client.getFirst(params),
	},
	{
		name: "getByID",
		fn: ({ client, docs }, params) => client.getByID(docs.default.id, params),
	},
	{
		name: "getByIDs",
		fn: ({ client, docs }, params) => client.getByIDs([docs.default.id, docs.default2.id], params),
	},
	{
		name: "getByUID",
		fn: ({ client, docs }, params) => client.getByUID(docs.default.type, docs.default.uid, params),
	},
	{
		name: "getByUIDs",
		fn: ({ client, docs }, params) =>
			client.getByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid], params),
	},
	{
		name: "getAllByIDs",
		fn: ({ client, docs }, params) =>
			client.getAllByIDs([docs.default.id, docs.default2.id], params),
	},
	{
		name: "getAllByUIDs",
		fn: ({ client, docs }, params) =>
			client.getAllByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid], params),
	},
	{
		name: "getByType",
		fn: ({ client, docs }, params) => client.getByType(docs.default.type, params),
	},
	{
		name: "getAllByType",
		fn: ({ client, docs }, params) => client.getAllByType(docs.default.type, params),
	},
	{
		name: "getSingle",
		fn: ({ client, docs }, params) => client.getSingle(docs.defaultSingle.type, params),
	},
	{
		name: "getByTag",
		fn: ({ client, docs }, params) => client.getByTag(docs.default.tags[0], params),
	},
	{
		name: "getAllByTag",
		fn: ({ client, docs }, params) => client.getAllByTag(docs.default.tags[0], params),
	},
	{
		name: "getBySomeTags",
		fn: ({ client, docs }, params) =>
			client.getBySomeTags([docs.default.tags[0], docs.default2.tags[0]], params),
	},
	{
		name: "getAllBySomeTags",
		fn: ({ client, docs }, params) =>
			client.getAllBySomeTags([docs.default.tags[0], docs.default2.tags[0]], params),
	},
	{
		name: "getByEveryTag",
		fn: ({ client, docs }, params) =>
			client.getByEveryTag([docs.default.tags[0], docs.default2.tags[0]], params),
	},
	{
		name: "getAllByEveryTag",
		fn: ({ client, docs }, params) =>
			client.getAllByEveryTag([docs.default.tags[0], docs.default2.tags[0]], params),
	},
	{
		name: "dangerouslyGetAll",
		fn: ({ client }, params) => client.dangerouslyGetAll(params),
	},
]

for (const { name, fn } of queryCases) {
	describe(name, () => {
		test("supports params", async () => {
			const client = createTestClient()
			await fn({ client, docs }, { after: "foo", routes: [] })
			const params = getSearches(client).at(-1)
			assert.equal(params?.get("after"), "foo")
			assert.equal(params?.get("routes"), "[]")
		})

		test("supports default params", async () => {
			const client = createTestClient()
			client.defaultParams = { after: "foo" }
			await fn({ client, docs }, { routes: [] })
			const params = getSearches(client).at(-1)
			assert.equal(params?.get("after"), "foo")
			assert.equal(params?.get("routes"), "[]")
		})

		test("uses cached repository metadata within the client's repository cache TTL", async (t) => {
			const client = createTestClient()
			await fn({ client, docs })
			await fn({ client, docs })
			const now = performance.now()
			t.mock.method(performance, "now", () => now + 5000)
			await fn({ client, docs })
			assert.equal(getRepositoryRequests(client).length, 2)
		})

		test("retries with the master ref when an invalid ref is used", async () => {
			const client = createTestClient()
			queueResponses(client, async () => response.repository("invalid"))
			await fn({ client, docs })
			assert.ok(getSearches(client).some((params) => params.get("ref") === "invalid"))
			assert.notEqual(getSearches(client).at(-1)?.get("ref"), "invalid")
		})

		test("throws if the maximum number of retries with invalid refs is reached", async () => {
			const client = createTestClient()
			queueResponses(
				client,
				async () => response.repository("invalid"),
				async () => response.refNotFound("invalid"),
				async () => response.repository("invalid"),
				async () => response.refNotFound("invalid"),
			)
			await assert.rejects(async () => fn({ client, docs }), RefNotFoundError)
		})

		test("fetches a new master ref on subsequent queries if an invalid ref is used", async () => {
			const client = createTestClient()
			queueResponses(client, async () => response.repository("invalid"))
			await fn({ client, docs })
			assert.ok(getSearches(client).some((params) => params.get("ref") === "invalid"))
			assert.notEqual(getSearches(client).at(-1)?.get("ref"), "invalid")
			await fn({ client, docs })
			assert.notEqual(getSearches(client).at(-1)?.get("ref"), "invalid")
			assert.equal(getRepositoryRequests(client).length, 2)
		})

		test("retries with the master ref when an expired ref is used", async () => {
			const client = createTestClient()
			queueResponses(client, async () => response.repository("expired"))
			await fn({ client, docs })
			assert.ok(getSearches(client).some((params) => params.get("ref") === "expired"))
			assert.notEqual(getSearches(client).at(-1)?.get("ref"), "expired")
		})

		test("throttles invalid ref logs", async (t) => {
			const client = createTestClient()
			const warn = t.mock.method(console, "warn", () => {})
			queueResponses(
				client,
				async () => response.repository("invalid"),
				async () => response.refNotFound("invalid"),
				async () => response.repository("invalid"),
				async () => response.refNotFound("invalid"),
			)
			await assert.rejects(async () => fn({ client, docs }), RefNotFoundError)
			assert.equal(warn.mock.calls.length, 1)
		})

		test("waits before retrying a rate limited request without a retry-after header", async (t) => {
			const client = createTestClient()
			const { setTimeout } = globalThis
			const timeout = t.mock.method(
				globalThis,
				"setTimeout",
				(fn: () => void, ms: number, ...args: []) => setTimeout(fn, ms === 1500 ? 0 : ms, ...args),
			)
			queueResponses(
				client,
				async () => new Response(null, { status: 429 }),
				async () => response.repository("ref"),
				async () => response.search([{ id: "1" }]),
			)
			await fn({ client, docs })
			assert.ok(timeout.mock.calls.some((call) => call.arguments[1] === 1500))
		})

		test("supports fetch options", async () => {
			const client = createTestClient()
			await fn({ client, docs }, { fetchOptions: { cache: "no-cache" } })
			assert.partialDeepStrictEqual(client.fetchFn.mock.calls.at(-1)?.arguments[1], {
				cache: "no-cache",
			})
		})

		test("supports default fetch options", async () => {
			const client = createTestClient()
			client.fetchOptions = { cache: "no-cache" }
			await fn({ client, docs }, { fetchOptions: { headers: { foo: "bar" } } })
			assert.partialDeepStrictEqual(client.fetchFn.mock.calls.at(-1)?.arguments[1], {
				cache: "no-cache",
				headers: { foo: "bar" },
			})
		})

		test("supports signal", async () => {
			const client = createTestClient()
			await assert.rejects(
				async () => fn({ client, docs }, { fetchOptions: { signal: AbortSignal.abort() } }),
				/aborted/,
			)
		})

		test("shares concurrent equivalent network requests", async () => {
			const client = createTestClient()
			const controller1 = new AbortController()
			const controller2 = new AbortController()
			await Promise.all([
				fn({ client, docs }),
				fn({ client, docs }),
				fn({ client, docs }, { signal: controller1.signal }),
				fn({ client, docs }, { signal: controller1.signal }),
				fn({ client, docs }, { signal: controller2.signal }),
				fn({ client, docs }, { signal: controller2.signal }),
			])
			await fn({ client, docs })
			assert.equal(getRepositoryRequests(client).length, 3)
			assert.equal(getSearches(client).length, 4)
		})
	})
}

type MetadataCase = {
	name: keyof Client
	fn: (
		args: { client: Client; docs: Docs; accessToken: string; release: Ref },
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
			await fn({ client, accessToken, docs, release }, { fetchOptions: { cache: "no-cache" } })
			assert.partialDeepStrictEqual(client.fetchFn.mock.calls.at(-1)!.arguments[1], {
				cache: "no-cache",
			})
		})

		test("supports default fetch options", async () => {
			const client = createTestClient()
			client.fetchOptions = { cache: "no-cache" }
			await fn(
				{ client, accessToken, docs, release },
				{ fetchOptions: { headers: { foo: "bar" } } },
			)
			assert.partialDeepStrictEqual(client.fetchFn.mock.calls.at(-1)!.arguments[1], {
				cache: "no-cache",
				headers: { foo: "bar" },
			})
		})

		test("supports signal", async () => {
			const client = createTestClient()
			await assert.rejects(
				async () =>
					fn(
						{ client, accessToken, docs, release },
						{ fetchOptions: { signal: AbortSignal.abort() } },
					),
				/aborted/,
			)
		})
	})
}
