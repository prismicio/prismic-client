import { vi } from "vitest"

import { filter } from "../src"
import { getWaitTime, it } from "./it"

it("returns multiple documents", async ({ expect, client, docs }) => {
	const res = await client.dangerouslyGetAll()
	expect(res.length).toBeGreaterThan(1)
	expect(res).toContainEqual(expect.objectContaining({ id: docs.default.id }))
	expect(res).toContainEqual(expect.objectContaining({ id: docs.default2.id }))
	expect(res).toContainEqual(expect.objectContaining({ id: docs.default3.id }))
	expect(res).toContainEqual(expect.objectContaining({ id: docs.default4.id }))
	expect(res).toContainEqual(expect.objectContaining({ id: docs.defaultSingle.id }))
})

it("fetches every page", async ({ expect, client, docs }) => {
	const ids = [docs.default, docs.default2, docs.default3, docs.default4].map((doc) => doc.id)
	const res = await client.dangerouslyGetAll({
		filters: [filter.in("document.id", ids)],
		pageSize: 2,
	})
	expect(res.map((doc) => doc.id).sort()).toEqual(ids.sort())
	expect(client).toHaveFetchedContentAPITimes(2)
})

it("can be limited", async ({ expect, client }) => {
	const res = await client.dangerouslyGetAll({ limit: 1 })
	expect(res).toHaveLength(1)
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

it("throttles requests with multiple pages", async ({ expect, client, masterRef, response }) => {
	vi.mocked(client.fetchFn)
		.mockResolvedValueOnce(response.repository(masterRef))
		.mockResolvedValueOnce(response.search([{ id: "1" }], { next_page: "1" }))
		.mockResolvedValueOnce(response.search([{ id: "1" }]))
	expect(await getWaitTime(() => client.dangerouslyGetAll())).toBe(500)
	expect(client).toHaveFetchedContentAPITimes(2)
})

it("does not throttle requests after a CDN cache hit", async ({
	expect,
	client,
	masterRef,
	response,
}) => {
	const cacheHit = response.search([{ id: "1" }], { next_page: "1" })
	cacheHit.headers.set("x-cache", "Hit from cloudfront")
	vi.mocked(client.fetchFn)
		.mockResolvedValueOnce(response.repository(masterRef))
		.mockResolvedValueOnce(cacheHit)
		.mockResolvedValueOnce(response.search([{ id: "1" }]))
	expect(await getWaitTime(() => client.dangerouslyGetAll())).toBe(0)
	expect(client).toHaveFetchedContentAPITimes(2)
})

it("does not throttle requests after a response replayed from a cache", async ({
	expect,
	client,
	masterRef,
	response,
}) => {
	const replayed = response.search([{ id: "1" }], { next_page: "1" })
	replayed.headers.set("x-cache", "Miss from cloudfront")
	replayed.headers.set("date", new Date(Date.now() - 60_000).toUTCString())
	vi.mocked(client.fetchFn)
		.mockResolvedValueOnce(response.repository(masterRef))
		.mockResolvedValueOnce(replayed)
		.mockResolvedValueOnce(response.search([{ id: "1" }]))
	expect(await getWaitTime(() => client.dangerouslyGetAll())).toBe(0)
	expect(client).toHaveFetchedContentAPITimes(2)
})

it("throttles requests after a freshly generated response", async ({
	expect,
	client,
	masterRef,
	response,
}) => {
	const fresh = response.search([{ id: "1" }], { next_page: "1" })
	fresh.headers.set("date", new Date(Date.now() - 1_000).toUTCString())
	vi.mocked(client.fetchFn)
		.mockResolvedValueOnce(response.repository(masterRef))
		.mockResolvedValueOnce(fresh)
		.mockResolvedValueOnce(response.search([{ id: "1" }]))
	expect(await getWaitTime(() => client.dangerouslyGetAll())).toBe(500)
	expect(client).toHaveFetchedContentAPITimes(2)
})

it("returns immediately when the requested limit is reached", async ({
	expect,
	client,
	masterRef,
	response,
}) => {
	vi.mocked(client.fetchFn)
		.mockResolvedValueOnce(response.repository(masterRef))
		.mockResolvedValueOnce(response.search([{ id: "1" }], { next_page: "2" }))
	expect(await getWaitTime(() => client.dangerouslyGetAll({ limit: 1 }))).toBe(0)
	expect(client).toHaveFetchedContentAPITimes(1)
})

it("does not throttle single page requests", async ({ expect, client, masterRef, response }) => {
	vi.mocked(client.fetchFn)
		.mockResolvedValueOnce(response.repository(masterRef))
		.mockResolvedValueOnce(response.search([{ id: "1" }]))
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
