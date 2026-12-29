import assert from "node:assert/strict"
import { test } from "node:test"

import { RefNotFoundError } from "@prismicio/client"

import {
	assertFetchedContentAPI,
	assertFetchedContentAPITimes,
	assertFetchedRepoTimes,
	assertLastFetchedContentAPI,
	assertNotLastFetchedContentAPI,
} from "./assert.ts"
import { createTestClient, docs, queueResponses, repository, response } from "./utils.ts"

test("returns multiple documents", async () => {
	const client = createTestClient()
	const res = await client.dangerouslyGetAll()
	assert.ok(res.length > 1)
	assert.ok(res.some((item) => item.id === docs.default.id))
	assert.ok(res.some((item) => item.id === docs.default2.id))
	assert.ok(res.some((item) => item.id === docs.default3.id))
	assert.ok(res.some((item) => item.id === docs.default4.id))
	assert.ok(res.some((item) => item.id === docs.defaultSingle.id))
})

test("can be limited", async () => {
	const client = createTestClient()
	const res = await client.dangerouslyGetAll({ limit: 1 })
	assert.equal(res.length, 1)
})

test("does not include filters by default", async () => {
	const client = createTestClient()
	await client.dangerouslyGetAll()
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assert.equal(new URL(url).searchParams.has("q"), false)
})

test("uses a default page size", async () => {
	const client = createTestClient()
	await client.dangerouslyGetAll()
	assertLastFetchedContentAPI(client, { pageSize: "100" })
})

test("throttles requests with multiple pages", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([{ id: "1" }], { next_page: "1" }),
		async () => response.search([{ id: "1" }]),
	)
	const start = performance.now()
	await client.dangerouslyGetAll()
	const elapsed = performance.now() - start
	assertFetchedContentAPITimes(client, 2)
	assert.ok(elapsed > 490, `${elapsed}`)
})

test("does not throttle requests after a CDN cache hit", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	const cacheHit = response.search([{ id: "1" }], { next_page: "1" })
	cacheHit.headers.set("x-cache", "Hit from cloudfront")
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => cacheHit,
		async () => response.search([{ id: "1" }]),
	)
	const start = performance.now()
	await client.dangerouslyGetAll()
	const elapsed = performance.now() - start
	assertFetchedContentAPITimes(client, 2)
	assert.ok(elapsed < 400, `${elapsed}`)
})

test("does not throttle requests after a response replayed from a cache", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	const replayed = response.search([{ id: "1" }], { next_page: "1" })
	replayed.headers.set("x-cache", "Miss from cloudfront")
	replayed.headers.set("date", new Date(Date.now() - 60_000).toUTCString())
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => replayed,
		async () => response.search([{ id: "1" }]),
	)
	const start = performance.now()
	await client.dangerouslyGetAll()
	const elapsed = performance.now() - start
	assertFetchedContentAPITimes(client, 2)
	assert.ok(elapsed < 400, `${elapsed}`)
})

test("throttles requests after a freshly generated response", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	const fresh = response.search([{ id: "1" }], { next_page: "1" })
	fresh.headers.set("date", new Date(Date.now() - 1_000).toUTCString())
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => fresh,
		async () => response.search([{ id: "1" }]),
	)
	const start = performance.now()
	await client.dangerouslyGetAll()
	const elapsed = performance.now() - start
	assertFetchedContentAPITimes(client, 2)
	assert.ok(elapsed > 490, `${elapsed}`)
})

test("returns immediately when the requested limit is reached", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([{ id: "1" }], { next_page: "2" }),
	)
	const start = performance.now()
	const res = await client.dangerouslyGetAll({ limit: 1 })
	const elapsed = performance.now() - start
	assert.deepEqual(res, [{ id: "1" }])
	assert.ok(elapsed < 400, `${elapsed}`)
})

test("does not throttle single page requests", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([{ id: "1" }]),
	)
	const start = performance.now()
	await client.dangerouslyGetAll()
	const elapsed = performance.now() - start
	assert.ok(elapsed < 400, `${elapsed}`)
})

test("optimizes page size when the limit is below the page size", async () => {
	const client = createTestClient()
	await client.dangerouslyGetAll({ limit: 2 })
	assertLastFetchedContentAPI(client, { pageSize: "2" })
})

test("does not optimize page size when the limit is above the page size", async () => {
	const client = createTestClient()
	await client.dangerouslyGetAll({ limit: 150 })
	assertLastFetchedContentAPI(client, { pageSize: "100" })
})

test("supports params", async () => {
	const client = createTestClient()
	await client.dangerouslyGetAll({ lang: "fr-fr" })
	assertLastFetchedContentAPI(client, { lang: "fr-fr" })
})

test("supports default params", async () => {
	const client = createTestClient()
	client.defaultParams = { lang: "fr-fr" }
	await client.dangerouslyGetAll({ routes: [] })
	assertLastFetchedContentAPI(client, { lang: "fr-fr", routes: "[]" })
})

test("uses cached repository metadata within the client's repository cache TTL", async (t) => {
	const client = createTestClient()
	await client.dangerouslyGetAll()
	await client.dangerouslyGetAll()
	const now = performance.now()
	t.mock.method(performance, "now", () => now + 5000)
	await client.dangerouslyGetAll()
	assertFetchedRepoTimes(client, 2)
})

test("retries with the master ref when an invalid ref is used", async () => {
	const client = createTestClient()
	queueResponses(client, async () => response.repository("invalid"))
	await client.dangerouslyGetAll()
	assertFetchedContentAPI(client, { ref: "invalid" })
	assertNotLastFetchedContentAPI(client, { ref: "invalid" })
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
	await assert.rejects(async () => client.dangerouslyGetAll(), RefNotFoundError)
})

test("fetches a new master ref on subsequent queries if an invalid ref is used", async () => {
	const client = createTestClient()
	queueResponses(client, async () => response.repository("invalid"))
	await client.dangerouslyGetAll()
	assertFetchedContentAPI(client, { ref: "invalid" })
	assertNotLastFetchedContentAPI(client, { ref: "invalid" })
	await client.dangerouslyGetAll()
	assertNotLastFetchedContentAPI(client, { ref: "invalid" })
	assertFetchedRepoTimes(client, 2)
})

test("retries with the master ref when an expired ref is used", async () => {
	const client = createTestClient()
	queueResponses(client, async () => response.repository("expired"))
	await client.dangerouslyGetAll()
	assertFetchedContentAPI(client, { ref: "expired" })
	assertNotLastFetchedContentAPI(client, { ref: "expired" })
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
	await assert.rejects(async () => client.dangerouslyGetAll(), RefNotFoundError)
	assert.equal(warn.mock.calls.length, 1)
})

test("supports fetch options", async () => {
	const client = createTestClient()
	await client.dangerouslyGetAll({ fetchOptions: { cache: "no-cache" } })
	assertLastFetchedContentAPI(client, {}, { cache: "no-cache" })
})

test("supports default fetch options", async () => {
	const client = createTestClient()
	client.fetchOptions = { cache: "no-cache" }
	await client.dangerouslyGetAll({ fetchOptions: { headers: { foo: "bar" } } })
	assertLastFetchedContentAPI(client, {}, { cache: "no-cache", headers: { foo: "bar" } })
})

test("supports signal", async () => {
	const client = createTestClient()
	await assert.rejects(
		async () => client.dangerouslyGetAll({ fetchOptions: { signal: AbortSignal.abort() } }),
		/aborted/,
	)
})

test("shares concurrent equivalent network requests", async () => {
	const client = createTestClient()
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.dangerouslyGetAll(),
		client.dangerouslyGetAll(),
		client.dangerouslyGetAll({ signal: controller1.signal }),
		client.dangerouslyGetAll({ signal: controller1.signal }),
		client.dangerouslyGetAll({ signal: controller2.signal }),
		client.dangerouslyGetAll({ signal: controller2.signal }),
	])
	await client.dangerouslyGetAll()
	assertFetchedRepoTimes(client, 3)
	assertFetchedContentAPITimes(client, 4)
})
