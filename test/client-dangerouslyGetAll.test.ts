import assert from "node:assert/strict"

import { RefNotFoundError } from "@prismicio/client"

import {
	assertFetchedContentAPI,
	assertFetchedContentAPITimes,
	assertFetchedRepoTimes,
	assertLastFetchedContentAPI,
	assertNotLastFetchedContentAPI,
} from "./assert.ts"
import { it, queueResponses } from "./it.ts"

it("returns multiple documents", async ({ client, docs }) => {
	const res = await client.dangerouslyGetAll()
	assert.ok(res.length > 1)
	assert.ok(res.some((item) => item.id === docs.default.id))
	assert.ok(res.some((item) => item.id === docs.default2.id))
	assert.ok(res.some((item) => item.id === docs.default3.id))
	assert.ok(res.some((item) => item.id === docs.default4.id))
	assert.ok(res.some((item) => item.id === docs.defaultSingle.id))
})

it("can be limited", async ({ client }) => {
	const res = await client.dangerouslyGetAll({ limit: 1 })
	assert.equal(res.length, 1)
})

it("does not include filters by default", async ({ client }) => {
	await client.dangerouslyGetAll()
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assert.equal(new URL(url).searchParams.has("q"), false)
})

it("uses a default page size", async ({ client }) => {
	await client.dangerouslyGetAll()
	assertLastFetchedContentAPI(client, { pageSize: "100" })
})

it("throttles requests with multiple pages", async ({ client, response, clock, repository }) => {
	const masterRef = await repository.getMasterRef()
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([{ id: "1" }], { next_page: "1" }),
		async () => response.search([{ id: "1" }]),
	)
	const elapsed = await clock.measure(() => client.dangerouslyGetAll())
	assertFetchedContentAPITimes(client, 2)
	assert.equal(elapsed, 500)
})

it("does not throttle requests after a CDN cache hit", async ({
	client,
	response,
	clock,
	repository,
}) => {
	const masterRef = await repository.getMasterRef()
	const cacheHit = response.search([{ id: "1" }], { next_page: "1" })
	cacheHit.headers.set("x-cache", "Hit from cloudfront")
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => cacheHit,
		async () => response.search([{ id: "1" }]),
	)
	const elapsed = await clock.measure(() => client.dangerouslyGetAll())
	assertFetchedContentAPITimes(client, 2)
	assert.equal(elapsed, 0)
})

it("does not throttle requests after a response replayed from a cache", async ({
	client,
	response,
	clock,
	repository,
}) => {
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
	const elapsed = await clock.measure(() => client.dangerouslyGetAll())
	assertFetchedContentAPITimes(client, 2)
	assert.equal(elapsed, 0)
})

it("throttles requests after a freshly generated response", async ({
	client,
	response,
	clock,
	repository,
}) => {
	const masterRef = await repository.getMasterRef()
	const fresh = response.search([{ id: "1" }], { next_page: "1" })
	fresh.headers.set("date", new Date(Date.now() - 1_000).toUTCString())
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => fresh,
		async () => response.search([{ id: "1" }]),
	)
	const elapsed = await clock.measure(() => client.dangerouslyGetAll())
	assertFetchedContentAPITimes(client, 2)
	assert.equal(elapsed, 500)
})

it("returns immediately when the requested limit is reached", async ({
	client,
	response,
	clock,
	repository,
}) => {
	const masterRef = await repository.getMasterRef()
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([{ id: "1" }], { next_page: "2" }),
	)
	let res
	const elapsed = await clock.measure(async () => {
		res = await client.dangerouslyGetAll({ limit: 1 })
	})
	assert.deepEqual(res, [{ id: "1" }])
	assert.equal(elapsed, 0)
})

it("does not throttle single page requests", async ({ client, response, clock, repository }) => {
	const masterRef = await repository.getMasterRef()
	queueResponses(
		client,
		async () => response.repository(masterRef),
		async () => response.search([{ id: "1" }]),
	)
	const elapsed = await clock.measure(() => client.dangerouslyGetAll())
	assert.equal(elapsed, 0)
})

it("optimizes page size when the limit is below the page size", async ({ client }) => {
	await client.dangerouslyGetAll({ limit: 2 })
	assertLastFetchedContentAPI(client, { pageSize: "2" })
})

it("does not optimize page size when the limit is above the page size", async ({ client }) => {
	await client.dangerouslyGetAll({ limit: 150 })
	assertLastFetchedContentAPI(client, { pageSize: "100" })
})

it("supports params", async ({ client }) => {
	await client.dangerouslyGetAll({ lang: "fr-fr" })
	assertLastFetchedContentAPI(client, { lang: "fr-fr" })
})

it("supports default params", async ({ client }) => {
	client.defaultParams = { lang: "fr-fr" }
	await client.dangerouslyGetAll({ routes: [] })
	assertLastFetchedContentAPI(client, { lang: "fr-fr", routes: "[]" })
})

it("uses cached repository metadata within the client's repository cache TTL", async ({
	client,
	clock,
}) => {
	await client.dangerouslyGetAll()
	await client.dangerouslyGetAll()
	clock.tick(5000)
	await client.dangerouslyGetAll()
	assertFetchedRepoTimes(client, 2)
})

it("retries with the master ref when an invalid ref is used", async ({ client, response }) => {
	queueResponses(client, async () => response.repository("invalid"))
	await client.dangerouslyGetAll()
	assertFetchedContentAPI(client, { ref: "invalid" })
	assertNotLastFetchedContentAPI(client, { ref: "invalid" })
})

it("throws if the maximum number of retries with invalid refs is reached", async ({
	client,
	response,
}) => {
	queueResponses(
		client,
		async () => response.repository("invalid"),
		async () => response.refNotFound("invalid"),
		async () => response.repository("invalid"),
		async () => response.refNotFound("invalid"),
	)
	await assert.rejects(async () => client.dangerouslyGetAll(), RefNotFoundError)
})

it("fetches a new master ref on subsequent queries if an invalid ref is used", async ({
	client,
	response,
}) => {
	queueResponses(client, async () => response.repository("invalid"))
	await client.dangerouslyGetAll()
	assertFetchedContentAPI(client, { ref: "invalid" })
	assertNotLastFetchedContentAPI(client, { ref: "invalid" })
	await client.dangerouslyGetAll()
	assertNotLastFetchedContentAPI(client, { ref: "invalid" })
	assertFetchedRepoTimes(client, 2)
})

it("retries with the master ref when an expired ref is used", async ({ client, response }) => {
	queueResponses(client, async () => response.repository("expired"))
	await client.dangerouslyGetAll()
	assertFetchedContentAPI(client, { ref: "expired" })
	assertNotLastFetchedContentAPI(client, { ref: "expired" })
})

it("throttles invalid ref logs", async ({ client, response, warn }) => {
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

it("supports fetch options", async ({ client }) => {
	await client.dangerouslyGetAll({ fetchOptions: { cache: "no-cache" } })
	assertLastFetchedContentAPI(client, {}, { cache: "no-cache" })
})

it("supports default fetch options", async ({ client }) => {
	client.fetchOptions = { cache: "no-cache" }
	await client.dangerouslyGetAll({ fetchOptions: { headers: { foo: "bar" } } })
	assertLastFetchedContentAPI(client, {}, { cache: "no-cache", headers: { foo: "bar" } })
})

it("supports signal", async ({ client }) => {
	await assert.rejects(
		async () => client.dangerouslyGetAll({ fetchOptions: { signal: AbortSignal.abort() } }),
		/aborted/,
	)
})

it("shares concurrent equivalent network requests", async ({ client }) => {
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
