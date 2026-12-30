import { vi } from "vitest"

import { getWaitTime, it, mockResponses } from "./it"

it("returns multiple documents", async ({ expect, client, docs }) => {
	const res = await client.dangerouslyGetAll()
	expect(res.length).toBeGreaterThan(1)
	expect(res).toContainEqual(expect.objectContaining({ id: docs.default.id }))
	expect(res).toContainEqual(expect.objectContaining({ id: docs.default2.id }))
	expect(res).toContainEqual(expect.objectContaining({ id: docs.default3.id }))
	expect(res).toContainEqual(expect.objectContaining({ id: docs.default4.id }))
	expect(res).toContainEqual(expect.objectContaining({ id: docs.defaultSingle.id }))
})

it("does not include filters by default", async ({ expect, client }) => {
	await client.dangerouslyGetAll()
	const url = vi.mocked(client.fetchFn).mock.lastCall![0]
	expect(url).not.toHaveSearchParam("q")
})

it("uses a default page size", async ({ expect, client }) => {
	await client.dangerouslyGetAll()
	expect(client).toHaveLastFetchedContentAPI({ pageSize: "100" })
})

it("supports a page size", async ({ expect, client }) => {
	mockResponses(client, {})
	client.defaultParams = { pageSize: 10 }
	await client.dangerouslyGetAll()
	expect(client).toHaveLastFetchedContentAPI({ pageSize: "10" })
	await client.dangerouslyGetAll({ pageSize: 20 })
	expect(client).toHaveLastFetchedContentAPI({ pageSize: "20" })
})

it("throttles requests with multiple pages", async ({ expect, client, response }) => {
	mockResponses(client, {
		search: [response.search([{ id: "1" }], { next_page: "1" }), response.search([{ id: "1" }])],
	})
	expect(await getWaitTime(() => client.dangerouslyGetAll())).toBeCloseTo(500, -2)
	expect(client).toHaveFetchedContentAPITimes(2)
})

it("does not throttle requests after a CDN cache hit", async ({ expect, client, response }) => {
	const cacheHit = response.search([{ id: "1" }], { next_page: "1" })
	cacheHit.headers.set("x-cache", "Hit from cloudfront")
	mockResponses(client, { search: [cacheHit, response.search([{ id: "1" }])] })
	expect(await getWaitTime(() => client.dangerouslyGetAll())).toBe(0)
	expect(client).toHaveFetchedContentAPITimes(2)
})

it("does not throttle requests after a response replayed from a cache", async ({
	expect,
	client,
	response,
}) => {
	const replayed = response.search([{ id: "1" }], { next_page: "1" })
	replayed.headers.set("x-cache", "Miss from cloudfront")
	replayed.headers.set("date", new Date(Date.now() - 60_000).toUTCString())
	mockResponses(client, { search: [replayed, response.search([{ id: "1" }])] })
	expect(await getWaitTime(() => client.dangerouslyGetAll())).toBe(0)
	expect(client).toHaveFetchedContentAPITimes(2)
})

it("throttles requests after a freshly generated response", async ({
	expect,
	client,
	response,
}) => {
	const fresh = response.search([{ id: "1" }], { next_page: "1" })
	fresh.headers.set("x-cache", "Miss from cloudfront")
	fresh.headers.set("date", new Date(Date.now() - 1_000).toUTCString())
	mockResponses(client, { search: [fresh, response.search([{ id: "1" }])] })
	expect(await getWaitTime(() => client.dangerouslyGetAll())).toBeCloseTo(500, -2)
	expect(client).toHaveFetchedContentAPITimes(2)
})

it("returns immediately when the requested limit is reached", async ({
	expect,
	client,
	response,
}) => {
	mockResponses(client, { search: [response.search([{ id: "1" }], { next_page: "2" })] })
	expect(await getWaitTime(() => client.dangerouslyGetAll({ limit: 1 }))).toBe(0)
	expect(client).toHaveFetchedContentAPITimes(1)
})

it("does not throttle single page requests", async ({ expect, client, response }) => {
	mockResponses(client, { search: [response.search([{ id: "1" }])] })
	expect(await getWaitTime(() => client.dangerouslyGetAll())).toBe(0)
})

it("optimizes page size when the limit is below the page size", async ({ expect, client }) => {
	await client.dangerouslyGetAll({ limit: 2 })
	expect(client).toHaveLastFetchedContentAPI({ pageSize: "2" })
})

it("does not optimize page size when the limit is above the page size", async ({
	expect,
	client,
}) => {
	await client.dangerouslyGetAll({ limit: 150 })
	expect(client).toHaveLastFetchedContentAPI({ pageSize: "100" })
})

it("ignores extra documents when the page size is above the limit", async ({
	expect,
	client,
	response,
}) => {
	mockResponses(client, { search: [response.search([{ id: "1" }, { id: "2" }])] })
	expect(await client.dangerouslyGetAll({ limit: 1 })).toHaveLength(1)
})
