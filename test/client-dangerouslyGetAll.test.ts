import assert from "node:assert/strict"
import { test } from "node:test"

import {
	createTestClient,
	docs,
	getSearches,
	getWaitTime,
	mockResponses,
	response,
} from "./utils.ts"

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

test("does not include filters by default", async () => {
	const client = createTestClient()
	await client.dangerouslyGetAll()
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assert.equal(new URL(url).searchParams.has("q"), false)
})

test("supports a page size", async () => {
	const client = createTestClient()
	mockResponses(client)
	client.defaultParams = { pageSize: 10 }
	await client.dangerouslyGetAll()
	assert.equal(getSearches(client).at(-1)?.get("pageSize"), "10")
	await client.dangerouslyGetAll({ pageSize: 20 })
	assert.equal(getSearches(client).at(-1)?.get("pageSize"), "20")
})

test("throttles requests with multiple pages", async () => {
	const client = createTestClient()
	mockResponses(client, {
		search: [response.search([{ id: "1" }], { next_page: "1" }), response.search([{ id: "1" }])],
	})
	assert.ok(Math.abs((await getWaitTime(() => client.dangerouslyGetAll())) - 500) < 50)
	assert.equal(getSearches(client).length, 2)
})

test("does not throttle requests after a CDN cache hit", async () => {
	const client = createTestClient()
	const cacheHit = response.search([{ id: "1" }], { next_page: "1" })
	cacheHit.headers.set("x-cache", "Hit from cloudfront")
	mockResponses(client, { search: [cacheHit, response.search([{ id: "1" }])] })
	assert.equal(await getWaitTime(() => client.dangerouslyGetAll()), 0)
	assert.equal(getSearches(client).length, 2)
})

test("does not throttle requests after a response replayed from a cache", async () => {
	const client = createTestClient()
	const replayed = response.search([{ id: "1" }], { next_page: "1" })
	replayed.headers.set("x-cache", "Miss from cloudfront")
	replayed.headers.set("date", new Date(Date.now() - 60_000).toUTCString())
	mockResponses(client, { search: [replayed, response.search([{ id: "1" }])] })
	assert.equal(await getWaitTime(() => client.dangerouslyGetAll()), 0)
	assert.equal(getSearches(client).length, 2)
})

test("throttles requests after a freshly generated response", async () => {
	const client = createTestClient()
	const fresh = response.search([{ id: "1" }], { next_page: "1" })
	fresh.headers.set("x-cache", "Miss from cloudfront")
	fresh.headers.set("date", new Date(Date.now() - 1_000).toUTCString())
	mockResponses(client, { search: [fresh, response.search([{ id: "1" }])] })
	assert.ok(Math.abs((await getWaitTime(() => client.dangerouslyGetAll())) - 500) < 50)
	assert.equal(getSearches(client).length, 2)
})

test("returns immediately when the requested limit is reached", async () => {
	const client = createTestClient()
	mockResponses(client, { search: [response.search([{ id: "1" }], { next_page: "2" })] })
	assert.equal(await getWaitTime(() => client.dangerouslyGetAll({ limit: 1 })), 0)
	assert.equal(getSearches(client).length, 1)
})

test("does not throttle single page requests", async () => {
	const client = createTestClient()
	mockResponses(client, { search: [response.search([{ id: "1" }])] })
	assert.equal(await getWaitTime(() => client.dangerouslyGetAll()), 0)
})

test("optimizes page size when the limit is below the page size", async () => {
	const client = createTestClient()
	await client.dangerouslyGetAll({ limit: 2 })
	assert.equal(getSearches(client).at(-1)?.get("pageSize"), "2")
})

test("does not optimize page size when the limit is above the page size", async () => {
	const client = createTestClient()
	await client.dangerouslyGetAll({ limit: 150 })
	assert.equal(getSearches(client).at(-1)?.get("pageSize"), "100")
})

test("ignores extra documents when the page size is above the limit", async () => {
	const client = createTestClient()
	mockResponses(client, { search: [response.search([{ id: "1" }, { id: "2" }])] })
	assert.equal((await client.dangerouslyGetAll({ limit: 1 })).length, 1)
})
